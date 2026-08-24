import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getUserFromRequest } from "@/lib/auth";

// GET /api/orders - Get user's order history
export async function GET(req: Request) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const orders = await prisma.order.findMany({
      where: { userId: user.id },
      include: {
        orderItems: {
          include: {
            product: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ orders });
  } catch (error) {
    console.error("Get Orders Error:", error);
    return NextResponse.json(
      { error: "Internal server error occurred while retrieving orders" },
      { status: 500 }
    );
  }
}

// POST /api/orders - Place a new order
export async function POST(req: Request) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const { name, phone, address, city, state, postalCode, paymentMethod } = await req.json();

    if (!name || !phone || !address || !city || !state || !postalCode || !paymentMethod) {
      return NextResponse.json({ error: "Please fill in all shipping details" }, { status: 400 });
    }

    // Retrieve user's cart items
    const cartItems = await prisma.cartItem.findMany({
      where: { userId: user.id },
      include: { product: true },
    });

    if (cartItems.length === 0) {
      return NextResponse.json({ error: "Your cart is empty" }, { status: 400 });
    }

    // Execute order operations in a transaction
    const orderResult = await prisma.$transaction(async (tx) => {
      let subtotal = 0;

      // 1. Verify stock and calculate total
      for (const item of cartItems) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
        });

        if (!product) {
          throw new Error(`Product not found: ${item.product.name}`);
        }

        if (product.stock < item.quantity) {
          throw new Error(`Out of stock: Only ${product.stock} items left of ${product.name}`);
        }

        // Deduct stock
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: product.stock - item.quantity,
          },
        });

        subtotal += product.price * item.quantity;
      }

      // Calculate final total
      const shipping = subtotal > 1999 ? 0 : 99;
      const total = subtotal + shipping;

      // JSON address object
      const fullAddress = JSON.stringify({
        name,
        phone,
        address,
        city,
        state,
        postalCode,
      });

      // 2. Create the Order
      const order = await tx.order.create({
        data: {
          userId: user.id,
          total,
          address: fullAddress,
          paymentMethod,
          status: "Pending", // initial order state
        },
      });

      // 3. Create OrderItems
      for (const item of cartItems) {
        await tx.orderItem.create({
          data: {
            orderId: order.id,
            productId: item.productId,
            price: item.product.price, // capture product price at purchase
            quantity: item.quantity,
          },
        });
      }

      // 4. Clear the User's Cart
      await tx.cartItem.deleteMany({
        where: { userId: user.id },
      });

      return order;
    });

    return NextResponse.json({
      success: true,
      message: "Order placed successfully",
      order: orderResult,
    });
  } catch (error: any) {
    console.error("Place Order Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to process order. Please try again." },
      { status: 400 }
    );
  }
}
