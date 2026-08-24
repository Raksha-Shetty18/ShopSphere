import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getUserFromRequest } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const user = await getUserFromRequest(req);
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const range = searchParams.get("range") || "7d"; // "7d", "30d", "90d"

    // 1. Fetch aggregate statistics
    const totalProducts = await prisma.product.count();
    const totalUsers = await prisma.user.count({
      where: { role: "USER" },
    });
    const totalOrders = await prisma.order.count();
    const pendingOrders = await prisma.order.count({
      where: { status: "Pending" },
    });

    const ordersForRevenue = await prisma.order.findMany({
      where: {
        status: { not: "Cancelled" },
      },
      select: { total: true },
    });
    const totalRevenue = ordersForRevenue.reduce((sum, o) => sum + o.total, 0);

    // 2. Fetch Low Stock Alerts
    const lowStockAlerts = await prisma.product.findMany({
      where: {
        stock: { lte: 5 },
      },
      select: {
        id: true,
        name: true,
        stock: true,
        image: true,
      },
      orderBy: { stock: "asc" },
      take: 10,
    });

    // 3. Fetch Recent Activity
    const recentActivity = await prisma.order.findMany({
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 8,
    });

    // 4. Calculate Sales Over Time based on Range
    let daysToFetch = 7;
    if (range === "30d") daysToFetch = 30;
    if (range === "90d") daysToFetch = 90;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysToFetch);
    startDate.setHours(0, 0, 0, 0);

    const recentOrders = await prisma.order.findMany({
      where: {
        createdAt: {
          gte: startDate,
        },
      },
      select: {
        total: true,
        createdAt: true,
      },
      orderBy: { createdAt: "asc" },
    });

    // Initialize date buckets
    const salesByDay: { [date: string]: { count: number; sales: number } } = {};
    for (let i = daysToFetch - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateKey = d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
      salesByDay[dateKey] = { count: 0, sales: 0 };
    }

    recentOrders.forEach((order) => {
      const dateKey = new Date(order.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
      });
      if (salesByDay[dateKey]) {
        salesByDay[dateKey].count += 1;
        salesByDay[dateKey].sales += order.total;
      }
    });

    const chartData = Object.keys(salesByDay).map((key) => ({
      date: key,
      orders: salesByDay[key].count,
      revenue: Math.round(salesByDay[key].sales),
    }));

    // 5. Best-Selling Products (Top 5)
    const bestSellersGroup = await prisma.orderItem.groupBy({
      by: ["productId"],
      where: {
        order: {
          status: { not: "Cancelled" },
        },
      },
      _sum: {
        quantity: true,
      },
      orderBy: {
        _sum: {
          quantity: "desc",
        },
      },
      take: 5,
    });

    const bestSellingProductIds = bestSellersGroup.map((b) => b.productId);
    const bestSellingProductsData = await prisma.product.findMany({
      where: {
        id: { in: bestSellingProductIds },
      },
      select: {
        id: true,
        name: true,
        price: true,
        image: true,
        category: true,
      },
    });

    const bestSellers = bestSellersGroup.map((groupItem) => {
      const product = bestSellingProductsData.find((p) => p.id === groupItem.productId);
      return {
        id: groupItem.productId,
        name: product?.name || "Deleted Product",
        price: product?.price || 0,
        image: product?.image || "",
        category: product?.category || "",
        unitsSold: groupItem._sum.quantity || 0,
      };
    }).sort((a, b) => b.unitsSold - a.unitsSold);

    // 6. Category Performance
    const orderItemsForCategory = await prisma.orderItem.findMany({
      where: {
        order: {
          status: { not: "Cancelled" },
        },
      },
      include: {
        product: {
          select: {
            category: true,
          },
        },
      },
    });

    const categoryMap: { [cat: string]: { revenue: number; orders: number } } = {};
    orderItemsForCategory.forEach((item) => {
      const cat = item.product?.category || "Other";
      if (!categoryMap[cat]) {
        categoryMap[cat] = { revenue: 0, orders: 0 };
      }
      categoryMap[cat].revenue += item.price * item.quantity;
      categoryMap[cat].orders += item.quantity;
    });

    const categoryPerformance = Object.keys(categoryMap).map((cat) => ({
      category: cat,
      revenue: Math.round(categoryMap[cat].revenue),
      unitsSold: categoryMap[cat].orders,
    }));

    // 7. Dynamic Notifications list
    const notifications: { id: string; text: string; time: string; type: "info" | "warning" | "alert" }[] = [];
    
    // Add out-of-stock / low-stock notices
    const outOfStockProducts = await prisma.product.findMany({
      where: { stock: 0 },
      select: { name: true },
      take: 3,
    });
    outOfStockProducts.forEach((p, idx) => {
      notifications.push({
        id: `out-stock-${idx}`,
        text: `Product "${p.name}" is completely out of stock`,
        time: "Just now",
        type: "alert",
      });
    });

    const lowStockProducts = await prisma.product.findMany({
      where: {
        stock: {
          gt: 0,
          lte: 5,
        },
      },
      select: { name: true, stock: true },
      take: 3,
    });
    lowStockProducts.forEach((p, idx) => {
      notifications.push({
        id: `low-stock-${idx}`,
        text: `Product "${p.name}" is low in stock (${p.stock} remaining)`,
        time: "1 hour ago",
        type: "warning",
      });
    });

    // Add recent order updates
    const lastOrders = await prisma.order.findMany({
      take: 3,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { name: true } } },
    });
    lastOrders.forEach((o) => {
      notifications.push({
        id: `order-${o.id}`,
        text: `New order #${o.id.slice(0, 8).toUpperCase()} received from ${o.user.name}`,
        time: "Recently",
        type: "info",
      });
    });

    return NextResponse.json({
      stats: {
        totalProducts,
        totalUsers,
        totalOrders,
        totalRevenue,
        pendingOrders,
      },
      lowStockAlerts,
      recentActivity,
      chartData,
      bestSellers,
      categoryPerformance,
      notifications,
    });
  } catch (error) {
    console.error("Get Admin Stats Error:", error);
    return NextResponse.json(
      { error: "Internal server error occurred" },
      { status: 500 }
    );
  }
}
