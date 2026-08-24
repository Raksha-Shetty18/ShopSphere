"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "./admin.module.css";
import { showToast } from "@/components/Toast";

interface Stats {
  totalProducts: number;
  totalUsers: number;
  totalOrders: number;
  totalRevenue: number;
  pendingOrders: number;
}

interface ChartItem {
  date: string;
  orders: number;
  revenue: number;
}

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  stock: number;
  createdAt?: string;
}

interface OrderItem {
  id: string;
  price: number;
  quantity: number;
  product: { name: string; image: string };
}

interface Order {
  id: string;
  total: number;
  address: string; // JSON
  paymentMethod: string;
  status: string;
  createdAt: string;
  user: { name: string; email: string };
  orderItems: OrderItem[];
}

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
  ordersCount: number;
  totalSpent: number;
}

interface NotificationItem {
  id: string;
  text: string;
  time: string;
  type: "info" | "warning" | "alert";
}

const STATUS_STEPS = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

export default function AdminPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  
  // Navigation Shell States
  const [activeTab, setActiveTab] = useState<"dashboard" | "products" | "orders" | "customers" | "analytics" | "settings">("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  
  // Dynamic Search & Notification States
  const [globalSearchQuery, setGlobalSearchQuery] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  
  // Admin Data States
  const [stats, setStats] = useState<Stats | null>(null);
  const [chartData, setChartData] = useState<ChartItem[]>([]);
  const [hoveredPointIdx, setHoveredPointIdx] = useState<number | null>(null);
  const [productViewMode, setProductViewMode] = useState<"list" | "grid">("list");
  const [chartRange, setChartRange] = useState<"7d" | "30d" | "90d">("7d");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  
  // Dashboard Extra States
  const [lowStockAlerts, setLowStockAlerts] = useState<Product[]>([]);
  const [recentActivity, setRecentActivity] = useState<Order[]>([]);
  const [bestSellers, setBestSellers] = useState<any[]>([]);
  const [categoryPerformance, setCategoryPerformance] = useState<any[]>([]);

  // Search & Filter States
  const [productSearch, setProductSearch] = useState("");
  const [productCategory, setProductCategory] = useState("All");
  const [productStockFilter, setProductStockFilter] = useState("All");
  const [productSort, setProductSort] = useState("newest");
  
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("All");
  const [orderDateFilter, setOrderDateFilter] = useState("");
  
  const [customerSearch, setCustomerSearch] = useState("");
  const [customerFilter, setCustomerFilter] = useState("All");
  const [customerSort, setCustomerSort] = useState("newest");

  // Product CRUD Modal States
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [prodName, setProdName] = useState("");
  const [prodDesc, setProdDesc] = useState("");
  const [prodPrice, setProdPrice] = useState("");
  const [prodCategory, setProdCategory] = useState("Electronics");
  const [prodImage, setProdImage] = useState("");
  const [prodStock, setProdStock] = useState("");
  const [savingProduct, setSavingProduct] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  // Expanded Details Drawers
  const [drawerOrder, setDrawerOrder] = useState<Order | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<User | null>(null);

  // Settings Configuration State
  const [storeName, setStoreName] = useState("ShopSphere");
  const [storeEmail, setStoreEmail] = useState("contact@shopsphere.com");
  const [storePhone, setStorePhone] = useState("+91 99999 88888");
  const [storeCurrency, setStoreCurrency] = useState("INR (₹)");
  const [lowStockThreshold, setLowStockThreshold] = useState("5");
  const [adminName, setAdminName] = useState("Admin User");
  const [adminEmail, setAdminEmail] = useState("admin@shopsphere.com");

  const checkAdminAccess = async () => {
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      if (!data.user || data.user.role !== "ADMIN") {
        showToast("Access denied: Admins only", "error");
        router.push("/");
        return;
      }
      setAdminName(data.user.name);
      setAdminEmail(data.user.email);
      
      // Load Initial Dashboard stats
      await loadStats(chartRange);
    } catch (err) {
      console.error(err);
      router.push("/");
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async (rangeValue: "7d" | "30d" | "90d") => {
    try {
      const res = await fetch(`/api/admin/stats?range=${rangeValue}`);
      const data = await res.json();
      if (data.stats) {
        setStats(data.stats);
        setChartData(data.chartData);
        setLowStockAlerts(data.lowStockAlerts || []);
        setRecentActivity(data.recentActivity || []);
        setBestSellers(data.bestSellers || []);
        setCategoryPerformance(data.categoryPerformance || []);
        setNotifications(data.notifications || []);
      }
    } catch (err) {
      console.error("Error loading dashboard metrics:", err);
    }
  };

  const loadProducts = async () => {
    try {
      const res = await fetch("/api/products");
      const data = await res.json();
      if (data.products) {
        setProducts(data.products);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadOrders = async () => {
    try {
      const res = await fetch("/api/admin/orders");
      const data = await res.json();
      if (data.orders) {
        setOrders(data.orders);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadUsers = async () => {
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      if (data.users) {
        setUsers(data.users);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    checkAdminAccess();
  }, [router]);

  // Load appropriate data when tab changes
  const handleTabChange = async (tab: typeof activeTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    if (tab === "dashboard") await loadStats(chartRange);
    if (tab === "products") await loadProducts();
    if (tab === "orders") await loadOrders();
    if (tab === "customers") await loadUsers();
    if (tab === "analytics") await loadStats(chartRange);
  };

  const handleRangeChange = async (range: "7d" | "30d" | "90d") => {
    setChartRange(range);
    await loadStats(range);
  };

  // PRODUCT CRUD OPERATIONS
  const openAddModal = () => {
    setEditingProduct(null);
    setProdName("");
    setProdDesc("");
    setProdPrice("");
    setProdCategory("Electronics");
    setProdImage("");
    setProdStock("");
    setProductModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setProdName(product.name);
    setProdDesc(product.description);
    setProdPrice(product.price.toString());
    setProdCategory(product.category);
    setProdImage(product.image);
    setProdStock(product.stock.toString());
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName || !prodDesc || !prodPrice || !prodCategory || !prodImage || !prodStock) {
      showToast("Please fill in all product fields", "warning");
      return;
    }

    setSavingProduct(true);
    const body = {
      id: editingProduct?.id,
      name: prodName,
      description: prodDesc,
      price: parseFloat(prodPrice),
      category: prodCategory,
      image: prodImage,
      stock: parseInt(prodStock),
    };

    try {
      const method = editingProduct ? "PUT" : "POST";
      const res = await fetch("/api/products", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save product");

      showToast(
        editingProduct ? "Product updated successfully" : "Product added successfully",
        "success"
      );
      
      setProductModalOpen(false);
      await loadProducts();
    } catch (error: any) {
      showToast(error.message, "error");
    } finally {
      setSavingProduct(false);
    }
  };

  const executeDeleteProduct = async () => {
    if (!productToDelete) return;
    try {
      const res = await fetch(`/api/products?id=${productToDelete.id}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete product");

      showToast(`Product deleted successfully`, "success");
      setProductToDelete(null);
      await loadProducts();
    } catch (error: any) {
      showToast(error.message, "error");
    }
  };

  // INLINE QUICK STOCK CHANGES
  const handleQuickStockChange = async (product: Product, newStock: number) => {
    try {
      const res = await fetch("/api/products", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...product,
          stock: newStock,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update stock");

      showToast(`Stock updated for ${product.name} to ${newStock}`, "success");
      // Update state locally
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, stock: newStock } : p))
      );
      // Reload stats alerts
      await loadStats(chartRange);
    } catch (error: any) {
      showToast(error.message, "error");
    }
  };

  // ORDER STATUS CHANGE
  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status: newStatus }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update order status");

      showToast(`Order updated to ${newStatus}`, "success");
      
      // Update local state
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
      if (drawerOrder?.id === orderId) {
        setDrawerOrder((prev) => (prev ? { ...prev, status: newStatus } : null));
      }
      await loadStats(chartRange);
    } catch (error: any) {
      showToast(error.message, "error");
    }
  };

  // TOGGLE REGISTERED USER ROLE
  const handleToggleUserRole = async (targetUser: User) => {
    const newRole = targetUser.role === "ADMIN" ? "USER" : "ADMIN";
    if (!confirm(`Are you sure you want to change the role of "${targetUser.name}" to ${newRole}?`)) {
      return;
    }

    try {
      const res = await fetch("/api/admin/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: targetUser.id, role: newRole }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update user role");

      showToast(`Role of ${targetUser.name} updated to ${newRole}`, "success");
      
      // Update local state
      setUsers((prev) =>
        prev.map((u) => (u.id === targetUser.id ? { ...u, role: newRole } : u))
      );
      if (selectedCustomer?.id === targetUser.id) {
        setSelectedCustomer((prev) => prev ? { ...prev, role: newRole } : null);
      }
      await loadStats(chartRange);
    } catch (error: any) {
      showToast(error.message, "error");
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    showToast("Store settings saved successfully", "success");
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      window.dispatchEvent(new Event("auth-updated"));
      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const parseAddress = (addressStr: string) => {
    try {
      return JSON.parse(addressStr);
    } catch (e) {
      return { name: "Customer", phone: "", address: addressStr, city: "", state: "", postalCode: "" };
    }
  };

  // FILTERS AND SORTING EXECUTION
  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.description.toLowerCase().includes(productSearch.toLowerCase());
    
    let matchesCategory = productCategory === "All" || p.category === productCategory;
    
    let matchesStock = true;
    if (productStockFilter === "Out") matchesStock = p.stock === 0;
    else if (productStockFilter === "Low") matchesStock = p.stock > 0 && p.stock <= parseInt(lowStockThreshold);
    else if (productStockFilter === "In") matchesStock = p.stock > parseInt(lowStockThreshold);

    return matchesSearch && matchesCategory && matchesStock;
  }).sort((a, b) => {
    if (productSort === "price_asc") return a.price - b.price;
    if (productSort === "price_desc") return b.price - a.price;
    if (productSort === "name_az") return a.name.localeCompare(b.name);
    if (productSort === "oldest") return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
    return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime(); // newest
  });

  const filteredOrders = orders.filter((o) => {
    const matchesSearch = o.id.toLowerCase().includes(orderSearch.toLowerCase()) ||
      o.user.name.toLowerCase().includes(orderSearch.toLowerCase()) ||
      o.user.email.toLowerCase().includes(orderSearch.toLowerCase());
    
    const matchesStatus = orderStatusFilter === "All" || o.status === orderStatusFilter;
    
    let matchesDate = true;
    if (orderDateFilter) {
      const orderDate = new Date(o.createdAt).toISOString().split("T")[0];
      matchesDate = orderDate === orderDateFilter;
    }

    return matchesSearch && matchesStatus && matchesDate;
  });

  const filteredCustomers = users.filter((u) => {
    const matchesSearch = u.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(customerSearch.toLowerCase());
    
    let matchesFilter = true;
    if (customerFilter === "Active") matchesFilter = u.ordersCount > 0;
    else if (customerFilter === "VIP") matchesFilter = u.totalSpent >= 5000;
    else if (customerFilter === "Admin") matchesFilter = u.role === "ADMIN";
    else if (customerFilter === "New") {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      matchesFilter = new Date(u.createdAt) >= oneWeekAgo;
    }

    return matchesSearch && matchesFilter;
  }).sort((a, b) => {
    if (customerSort === "oldest") return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    if (customerSort === "highest_spending") return b.totalSpent - a.totalSpent;
    if (customerSort === "most_orders") return b.ordersCount - a.ordersCount;
    if (customerSort === "name_az") return a.name.localeCompare(b.name);
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(); // newest first
  });

  // Global Navbar Search execution
  const globalSearchResults = {
    products: globalSearchQuery ? products.filter((p) => p.name.toLowerCase().includes(globalSearchQuery.toLowerCase())).slice(0, 3) : [],
    orders: globalSearchQuery ? orders.filter((o) => o.id.toLowerCase().includes(globalSearchQuery.toLowerCase())).slice(0, 3) : [],
    customers: globalSearchQuery ? users.filter((u) => u.name.toLowerCase().includes(globalSearchQuery.toLowerCase())).slice(0, 3) : [],
  };

  const hasGlobalSearchResults = globalSearchResults.products.length > 0 ||
    globalSearchResults.orders.length > 0 ||
    globalSearchResults.customers.length > 0;

  const maxRevenue = chartData.length > 0 ? Math.max(...chartData.map((d) => d.revenue), 1) : 1;
  const maxOrders = chartData.length > 0 ? Math.max(...chartData.map((d) => d.orders), 1) : 1;

  const getChartPoints = (width: number, height: number, type: "revenue" | "orders") => {
    if (chartData.length === 0) return [];
    const maxVal = type === "revenue" ? maxRevenue : maxOrders;
    return chartData.map((d, index) => {
      const x = (index / (chartData.length - 1 || 1)) * (width - 60) + 30;
      const y = height - (((type === "revenue" ? d.revenue : d.orders) / maxVal) * (height - 60) + 30);
      return { x, y, value: type === "revenue" ? d.revenue : d.orders, date: d.date };
    });
  };

  const generateCurveSvgPath = (points: { x: number; y: number }[], isFill = false, height = 240) => {
    if (points.length === 0) return "";
    let path = `M ${points[0].x} ${points[0].y}`;
    
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const cpX1 = p0.x + (p1.x - p0.x) / 2;
      const cpY1 = p0.y;
      const cpX2 = p0.x + (p1.x - p0.x) / 2;
      const cpY2 = p1.y;
      path += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${p1.x} ${p1.y}`;
    }
    
    if (isFill) {
      path += ` L ${points[points.length - 1].x} ${height - 20} L ${points[0].x} ${height - 20} Z`;
    }
    return path;
  };

  const getTimelineStepIcon = (step: string, isActive: boolean) => {
    const strokeColor = isActive ? "var(--primary-color)" : "var(--text-light)";
    const fillColor = isActive ? "var(--primary-light)" : "var(--bg-secondary)";
    
    switch (step) {
      case "Pending":
        return (
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 1.93-1.41L22 6H6"></path></svg>
        );
      case "Confirmed":
        return (
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
        );
      case "Processing":
        return (
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>
        );
      case "Shipped":
        return (
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>
        );
      case "Out for Delivery":
        return (
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
        );
      case "Delivered":
        return (
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
        );
      default:
        return null;
    }
  };

  const getTimelineStepDescription = (step: string) => {
    switch (step) {
      case "Pending": return "Awaiting billing verification & admin review.";
      case "Confirmed": return "Payment verified. Inventory allocated successfully.";
      case "Processing": return "Order is being packed at fulfillment center.";
      case "Shipped": return "Package in transit. Courier tracking active.";
      case "Out for Delivery": return "Fulfillment agent has dispatched packages.";
      case "Delivered": return "Delivered & signed. Transaction completed!";
      default: return "";
    }
  };

  const getOrderStatusIndex = (status: string) => {
    if (status === "Cancelled") return -1;
    return STATUS_STEPS.indexOf(status);
  };

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
      </div>
    );
  }

  return (
    <div className={styles.adminLayout}>
      
      {/* 1. LEFT SIDEBAR */}
      <aside className={`${styles.sidebar} ${sidebarCollapsed ? styles.collapsed : ""} ${mobileMenuOpen ? styles.mobileOpen : ""}`}>
        <div className={styles.sidebarBrand}>
          <div className={styles.brandLogo}>
            S<span>S</span>
          </div>
          <div className={styles.brandText}>
            <h3>ShopSphere</h3>
            <span>ADMIN PANEL</span>
          </div>
        </div>

        <nav className={styles.sidebarNav}>
          <button
            className={`${styles.navItem} ${activeTab === "dashboard" ? styles.activeNav : ""}`}
            onClick={() => handleTabChange("dashboard")}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="9"></rect><rect x="14" y="3" width="7" height="5"></rect><rect x="14" y="12" width="7" height="9"></rect><rect x="3" y="16" width="7" height="5"></rect></svg>
            <span>Dashboard</span>
          </button>
          
          <button
            className={`${styles.navItem} ${activeTab === "products" ? styles.activeNav : ""}`}
            onClick={() => handleTabChange("products")}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
            <span>Products</span>
          </button>

          <button
            className={`${styles.navItem} ${activeTab === "orders" ? styles.activeNav : ""}`}
            onClick={() => handleTabChange("orders")}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 1.93-1.41L22 6H6"></path></svg>
            <span>Orders</span>
            {stats && stats.pendingOrders > 0 && (
              <span className={styles.navBadge}>{stats.pendingOrders}</span>
            )}
          </button>

          <button
            className={`${styles.navItem} ${activeTab === "customers" ? styles.activeNav : ""}`}
            onClick={() => handleTabChange("customers")}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
            <span>Customers</span>
          </button>

          <button
            className={`${styles.navItem} ${activeTab === "analytics" ? styles.activeNav : ""}`}
            onClick={() => handleTabChange("analytics")}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>
            <span>Analytics</span>
          </button>

          <button
            className={`${styles.navItem} ${activeTab === "settings" ? styles.activeNav : ""}`}
            onClick={() => handleTabChange("settings")}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
            <span>Settings</span>
          </button>
        </nav>

        <div className={styles.sidebarFooter}>
          <button onClick={handleLogout} className={styles.logoutBtn}>
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Overlay backdrop for mobile slide-out drawer */}
      {mobileMenuOpen && (
        <div className={styles.mobileBackdrop} onClick={() => setMobileMenuOpen(false)}></div>
      )}

      {/* MAIN MAIN CONTENT CONTAINER */}
      <div className={styles.mainWrapper}>
        
        {/* 2. TOP NAVBAR */}
        <header className={styles.topNavbar}>
          <div className={styles.topNavbarLeft}>
            <button className={styles.menuToggle} onClick={() => setMobileMenuOpen(true)} aria-label="Toggle menu">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
            </button>
            <button className={styles.sidebarCollapseBtn} onClick={() => setSidebarCollapsed(!sidebarCollapsed)} aria-label="Collapse sidebar">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
            </button>
            <h2 className={styles.pageTitle}>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</h2>
          </div>

          <div className={styles.topNavbarRight}>
            {/* Global Search Box */}
            <div className={styles.globalSearchContainer}>
              <div className={styles.globalSearchBox}>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                <input
                  type="text"
                  placeholder="Quick search products, orders..."
                  value={globalSearchQuery}
                  onChange={(e) => setGlobalSearchQuery(e.target.value)}
                />
                {globalSearchQuery && (
                  <button onClick={() => setGlobalSearchQuery("")} className={styles.searchClear}>&times;</button>
                )}
              </div>
              
              {/* Search Results Dropdown Overlay */}
              {globalSearchQuery && (
                <div className={styles.searchResultsDropdown}>
                  {hasGlobalSearchResults ? (
                    <>
                      {globalSearchResults.products.length > 0 && (
                        <div className={styles.searchGroup}>
                          <span>Products</span>
                          {globalSearchResults.products.map((p) => (
                            <div
                              key={p.id}
                              className={styles.searchResultRow}
                              onClick={() => {
                                setGlobalSearchQuery("");
                                handleTabChange("products");
                                openEditModal(p);
                              }}
                            >
                              <img src={p.image} alt={p.name} />
                              <p>{p.name}</p>
                            </div>
                          ))}
                        </div>
                      )}
                      {globalSearchResults.orders.length > 0 && (
                        <div className={styles.searchGroup}>
                          <span>Orders</span>
                          {globalSearchResults.orders.map((o) => (
                            <div
                              key={o.id}
                              className={styles.searchResultRow}
                              onClick={() => {
                                setGlobalSearchQuery("");
                                handleTabChange("orders");
                                setDrawerOrder(o);
                              }}
                            >
                              <div className={styles.searchAvatar}>#</div>
                              <p>Order #{o.id.slice(0, 8).toUpperCase()} ({o.user.name})</p>
                            </div>
                          ))}
                        </div>
                      )}
                      {globalSearchResults.customers.length > 0 && (
                        <div className={styles.searchGroup}>
                          <span>Customers</span>
                          {globalSearchResults.customers.map((c) => (
                            <div
                              key={c.id}
                              className={styles.searchResultRow}
                              onClick={() => {
                                setGlobalSearchQuery("");
                                handleTabChange("customers");
                                setSelectedCustomer(c);
                              }}
                            >
                              <div className={styles.searchAvatar}>{c.name.slice(0,2).toUpperCase()}</div>
                              <p>{c.name} ({c.email})</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className={styles.searchNoResults}>No matches found.</div>
                  )}
                </div>
              )}
            </div>

            {/* Notification Bell Dropdown */}
            <div className={styles.notificationWrapper}>
              <button
                className={styles.navbarNotificationBtn}
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                aria-label="View notifications"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
                {notifications.length > 0 && <span className={styles.notifBadge}>{notifications.length}</span>}
              </button>

              {notificationsOpen && (
                <div className={styles.notificationsDropdown}>
                  <div className={styles.notifHeader}>
                    <h4>Alerts & Notices</h4>
                    <span>{notifications.length} Unread</span>
                  </div>
                  <div className={styles.notifList}>
                    {notifications.length > 0 ? (
                      notifications.map((notif) => (
                        <div
                          key={notif.id}
                          className={`${styles.notifItem} ${styles[notif.type]}`}
                          onClick={() => {
                            setNotificationsOpen(false);
                            if (notif.id.startsWith("out-stock") || notif.id.startsWith("low-stock")) {
                              handleTabChange("products");
                            } else {
                              handleTabChange("orders");
                            }
                          }}
                        >
                          <p>{notif.text}</p>
                          <span>{notif.time}</span>
                        </div>
                      ))
                    ) : (
                      <div className={styles.notifEmpty}>You're all caught up! 🎉</div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Admin Avatar Dropdown */}
            <div className={styles.adminDropdownWrapper}>
              <button
                className={styles.avatarButton}
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                aria-label="View profile options"
              >
                <div className={styles.navbarAvatar}>
                  {adminName.slice(0, 2).toUpperCase()}
                </div>
                <span>{adminName}</span>
              </button>

              {profileDropdownOpen && (
                <div className={styles.profileDropdown}>
                  <p className={styles.dropdownEmail}>{adminEmail}</p>
                  <button onClick={() => { setProfileDropdownOpen(false); handleTabChange("settings"); }}>
                    My Settings
                  </button>
                  <button onClick={() => { setProfileDropdownOpen(false); router.push("/"); }}>
                    Storefront
                  </button>
                  <button onClick={handleLogout} className={styles.dropdownLogoutBtn}>
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* main content tab renderers */}
        <main className={styles.mainContent}>

          {/* ======================================================== */}
          {/* TAB 1: DASHBOARD */}
          {/* ======================================================== */}
          {activeTab === "dashboard" && stats && (
            <div className={styles.tabPanel}>
              <div className={styles.dashboardWelcome}>
                <h1>Good morning, {adminName.split(" ")[0]} 👋</h1>
                <p>Here's what's happening with your store today.</p>
              </div>

              {/* KPI Cards Grid */}
              <div className={styles.statsCardsGrid}>
                <div className={`${styles.statsCard} ${styles.blue}`}>
                  <div className={styles.kpiHeader}>
                    <span>Total Revenue</span>
                    <div className={styles.kpiIcon}>₹</div>
                  </div>
                  <h3>₹{stats.totalRevenue.toLocaleString("en-IN")}</h3>
                  <p className={styles.kpiTrend} style={{ color: "var(--success-color)" }}>
                    ↑ 12.5% <span>vs last week</span>
                  </p>
                </div>

                <div className={`${styles.statsCard} ${styles.purple}`}>
                  <div className={styles.kpiHeader}>
                    <span>Total Orders</span>
                    <div className={styles.kpiIcon}>📦</div>
                  </div>
                  <h3>{stats.totalOrders}</h3>
                  <p className={styles.kpiTrend} style={{ color: "var(--success-color)" }}>
                    ↑ 8.2% <span>vs last week</span>
                  </p>
                </div>

                <div className={`${styles.statsCard} ${styles.green}`}>
                  <div className={styles.kpiHeader}>
                    <span>Active Customers</span>
                    <div className={styles.kpiIcon}>👤</div>
                  </div>
                  <h3>{stats.totalUsers}</h3>
                  <p className={styles.kpiTrend} style={{ color: "var(--success-color)" }}>
                    ↑ 4.1% <span>vs last week</span>
                  </p>
                </div>

                <div className={`${styles.statsCard} ${styles.amber}`}>
                  <div className={styles.kpiHeader}>
                    <span>Pending Orders</span>
                    <div className={styles.kpiIcon}>⏳</div>
                  </div>
                  <h3 style={{ color: stats.pendingOrders > 0 ? "var(--warning-color)" : "inherit" }}>
                    {stats.pendingOrders}
                  </h3>
                  <p className={styles.kpiTrend}>
                    <span>Awaiting processing</span>
                  </p>
                </div>
              </div>

              {/* Sales line graph & Insights split */}
              <div className={styles.dashboardSplit}>
                
                {/* Custom SVG line Chart */}
                <div className={styles.chartBlockCard}>
                  <div className={styles.chartHeader}>
                    <div>
                      <h3>Sales Overview</h3>
                      <div className={styles.chartLegend}>
                        <div className={styles.legendItem}>
                          <span className={styles.legendColor} style={{ backgroundColor: "var(--primary-color)" }}></span>
                          <span>Revenue (₹)</span>
                        </div>
                        <div className={styles.legendItem}>
                          <span className={styles.legendColor} style={{ backgroundColor: "var(--accent-color)" }}></span>
                          <span>Orders</span>
                        </div>
                      </div>
                    </div>
                    <div className={styles.rangeButtons}>
                      <button className={chartRange === "7d" ? styles.activeRange : ""} onClick={() => handleRangeChange("7d")}>7 Days</button>
                      <button className={chartRange === "30d" ? styles.activeRange : ""} onClick={() => handleRangeChange("30d")}>30 Days</button>
                      <button className={chartRange === "90d" ? styles.activeRange : ""} onClick={() => handleRangeChange("90d")}>90 Days</button>
                    </div>
                  </div>

                  {chartData.length > 0 ? (
                    <div className={styles.svgChartContainer} style={{ position: "relative" }}>
                      <div className={styles.svgChartWrapper}>
                        <svg width="100%" height="240" viewBox="0 0 600 240" preserveAspectRatio="none" className={styles.svgChartElement}>
                          <defs>
                            <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="var(--primary-color)" stopOpacity="0.25" />
                              <stop offset="100%" stopColor="var(--primary-color)" stopOpacity="0.0" />
                            </linearGradient>
                            <linearGradient id="ordersGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="var(--accent-color)" stopOpacity="0.2" />
                              <stop offset="100%" stopColor="var(--accent-color)" stopOpacity="0.0" />
                            </linearGradient>
                            <filter id="glow" x="-10%" y="-10%" width="120%" height="120%">
                              <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="var(--primary-color)" floodOpacity="0.15" />
                            </filter>
                          </defs>
                          {/* Grid lines */}
                          <line x1="30" y1="30" x2="580" y2="30" stroke="#f8fafc" strokeWidth="1" />
                          <line x1="30" y1="80" x2="580" y2="80" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3 3" />
                          <line x1="30" y1="130" x2="580" y2="130" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3 3" />
                          <line x1="30" y1="180" x2="580" y2="180" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3 3" />
                          <line x1="30" y1="210" x2="580" y2="210" stroke="#e2e8f0" strokeWidth="1.5" />
                          
                          {/* Area fills */}
                          <path d={generateCurveSvgPath(getChartPoints(600, 240, "revenue"), true, 240)} fill="url(#salesGrad)" />
                          <path d={generateCurveSvgPath(getChartPoints(600, 240, "orders"), true, 240)} fill="url(#ordersGrad)" />
                          
                          {/* Curved Lines */}
                          <path d={generateCurveSvgPath(getChartPoints(600, 240, "revenue"), false, 240)} fill="none" stroke="var(--primary-color)" strokeWidth="3" filter="url(#glow)" />
                          <path d={generateCurveSvgPath(getChartPoints(600, 240, "orders"), false, 240)} fill="none" stroke="var(--accent-color)" strokeWidth="2.5" />

                          {/* Hover Vertical Line and Points */}
                          {hoveredPointIdx !== null && (
                            <>
                              <line
                                x1={getChartPoints(600, 240, "revenue")[hoveredPointIdx]?.x}
                                y1="20"
                                x2={getChartPoints(600, 240, "revenue")[hoveredPointIdx]?.x}
                                y2="210"
                                stroke="var(--primary-color)"
                                strokeWidth="1.5"
                                strokeDasharray="4 4"
                              />
                              <circle
                                cx={getChartPoints(600, 240, "revenue")[hoveredPointIdx]?.x}
                                cy={getChartPoints(600, 240, "revenue")[hoveredPointIdx]?.y}
                                r="6"
                                fill="var(--primary-color)"
                                stroke="#ffffff"
                                strokeWidth="2"
                              />
                              <circle
                                cx={getChartPoints(600, 240, "orders")[hoveredPointIdx]?.x}
                                cy={getChartPoints(600, 240, "orders")[hoveredPointIdx]?.y}
                                r="5"
                                fill="var(--accent-color)"
                                stroke="#ffffff"
                                strokeWidth="2"
                              />
                            </>
                          )}

                          {/* Hover interaction columns */}
                          {getChartPoints(600, 240, "revenue").map((p, idx) => {
                            const colWidth = 550 / (chartData.length || 1);
                            return (
                              <rect
                                key={idx}
                                x={p.x - colWidth / 2}
                                y="10"
                                width={colWidth}
                                height="200"
                                fill="transparent"
                                style={{ cursor: "pointer" }}
                                onMouseEnter={() => setHoveredPointIdx(idx)}
                                onMouseLeave={() => setHoveredPointIdx(null)}
                              />
                            );
                          })}
                        </svg>
                        
                        <div className={styles.chartAxisLabels}>
                          <span>{chartData[0]?.date}</span>
                          <span>{chartData[Math.floor(chartData.length / 2)]?.date}</span>
                          <span>{chartData[chartData.length - 1]?.date}</span>
                        </div>
                      </div>

                      {/* Absolute Hover Tooltip overlay */}
                      {hoveredPointIdx !== null && chartData[hoveredPointIdx] && (
                        <div
                          className={styles.chartHoverTooltip}
                          style={{
                            left: `${Math.min(
                              Math.max(
                                (hoveredPointIdx / (chartData.length - 1 || 1)) * 90 + 5,
                                5
                              ),
                              80
                            )}%`,
                          }}
                        >
                          <p className={styles.tooltipDate}>{chartData[hoveredPointIdx].date}</p>
                          <div className={styles.tooltipRow}>
                            <span>Revenue:</span>
                            <strong>₹{chartData[hoveredPointIdx].revenue.toLocaleString("en-IN")}</strong>
                          </div>
                          <div className={styles.tooltipRow}>
                            <span>Orders:</span>
                            <strong>{chartData[hoveredPointIdx].orders} txns</strong>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className={styles.chartEmpty}>No transactions recorded in this period.</div>
                  )}
                </div>

                {/* Right side: Low stock dashboard check */}
                <div className={styles.lowStockDashboardCard}>
                  <div className={styles.cardHeaderFlex}>
                    <h3>Inventory Warnings</h3>
                    <button className={styles.viewInventoryLink} onClick={() => handleTabChange("products")}>
                      Manage Inventory
                    </button>
                  </div>
                  {lowStockAlerts.length > 0 ? (
                    <div className={styles.compactStockList}>
                      {lowStockAlerts.slice(0, 4).map((p) => (
                        <div key={p.id} className={styles.compactStockItem}>
                          <img src={p.image} alt={p.name} />
                          <div className={styles.stockItemInfo}>
                            <p className={styles.stockItemName}>{p.name}</p>
                            <div className={styles.progressRow}>
                              <div className={styles.progressBarBg}>
                                <div
                                  className={styles.progressBarFill}
                                  style={{
                                    width: `${Math.min((p.stock / parseInt(lowStockThreshold)) * 100, 100)}%`,
                                    backgroundColor: p.stock === 0 ? "var(--danger-color)" : "var(--warning-color)",
                                  }}
                                ></div>
                              </div>
                              <span className={p.stock === 0 ? styles.outColor : styles.lowColor}>
                                {p.stock === 0 ? "Out of Stock" : `${p.stock} left`}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className={styles.noAlertsState}>🎉 All products are fully stocked!</div>
                  )}
                </div>
              </div>

              {/* Bottom Row: Recent Orders list */}
              <div className={styles.recentOrdersDashboardCard}>
                <div className={styles.cardHeaderFlex} style={{ marginBottom: "1.5rem" }}>
                  <h3>Recent Orders Log</h3>
                  <button className={styles.viewOrdersBtnLink} onClick={() => handleTabChange("orders")}>
                    View All Orders
                  </button>
                </div>

                <div className={styles.tableWrapper}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Date Placed</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th style={{ textAlign: "right" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentActivity.slice(0, 5).map((order) => (
                        <tr key={order.id}>
                          <td><strong>#{order.id.slice(0, 8).toUpperCase()}</strong></td>
                          <td>
                            <div className={styles.custCellName}>
                              <span>{order.user.name}</span>
                              <small>{order.user.email}</small>
                            </div>
                          </td>
                          <td>
                            {new Date(order.createdAt).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                            })}
                          </td>
                          <td><strong>₹{order.total.toLocaleString("en-IN")}</strong></td>
                          <td>
                            <span className={`${styles.statusBadge} ${styles[order.status.toLowerCase().replace(/\s+/g, "")]}`}>
                              {order.status}
                            </span>
                          </td>
                          <td style={{ textAlign: "right" }}>
                            <button
                              className={styles.viewDetailsBtn}
                              onClick={() => setDrawerOrder(order)}
                            >
                              View Drawer
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 2: PRODUCTS CRUD */}
          {/* ======================================================== */}
          {activeTab === "products" && (
            <div className={styles.tabPanel}>
              <div className={styles.actionRow}>
                <div>
                  <h2>Products</h2>
                  <p className={styles.panelSubtitle}>Manage your store inventory and products.</p>
                </div>
              </div>

              {/* Compact inventory summary chips */}
              <div className={styles.premiumChipsRow}>
                <button
                  type="button"
                  className={`${styles.premiumFilterChip} ${productStockFilter === "All" ? styles.activePremiumChip : ""}`}
                  onClick={() => setProductStockFilter("All")}
                >
                  <span>All Products</span>
                  <span className={styles.chipCount}>{products.length}</span>
                </button>
                <button
                  type="button"
                  className={`${styles.premiumFilterChip} ${productStockFilter === "In" ? styles.activePremiumChip : ""}`}
                  onClick={() => setProductStockFilter("In")}
                >
                  <span>In Stock</span>
                  <span className={styles.chipCount}>{products.filter((p) => p.stock > parseInt(lowStockThreshold)).length}</span>
                </button>
                <button
                  type="button"
                  className={`${styles.premiumFilterChip} ${productStockFilter === "Low" ? styles.activePremiumChip : ""}`}
                  onClick={() => setProductStockFilter("Low")}
                >
                  <span>Low Stock</span>
                  <span className={styles.chipCount}>{products.filter((p) => p.stock > 0 && p.stock <= parseInt(lowStockThreshold)).length}</span>
                </button>
                <button
                  type="button"
                  className={`${styles.premiumFilterChip} ${productStockFilter === "Out" ? styles.activePremiumChip : ""}`}
                  onClick={() => setProductStockFilter("Out")}
                >
                  <span>Out of Stock</span>
                  <span className={styles.chipCount}>{products.filter((p) => p.stock === 0).length}</span>
                </button>
              </div>

              {/* Modern Action/Filter Toolbar */}
              <div className={styles.premiumToolbar}>
                <div className={styles.toolbarLeft}>
                  <div className={styles.premiumSearchBox}>
                    <svg className={styles.searchIcon} xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                    <input
                      type="text"
                      placeholder="Search products..."
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                    />
                  </div>
                </div>

                <div className={styles.toolbarCenter}>
                  <select value={productCategory} onChange={(e) => setProductCategory(e.target.value)} className={styles.premiumSelect}>
                    <option value="All">All Categories</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Fashion">Fashion</option>
                    <option value="Home">Home</option>
                    <option value="Accessories">Accessories</option>
                    <option value="Books">Books</option>
                  </select>

                  <select value={productStockFilter} onChange={(e) => setProductStockFilter(e.target.value)} className={styles.premiumSelect}>
                    <option value="All">All Stock</option>
                    <option value="In">In Stock</option>
                    <option value="Low">Low Stock</option>
                    <option value="Out">Out of Stock</option>
                  </select>

                  <select value={productSort} onChange={(e) => setProductSort(e.target.value)} className={styles.premiumSelect}>
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="price_asc">Price: Low → High</option>
                    <option value="price_desc">Price: High → Low</option>
                    <option value="name_az">Name: A → Z</option>
                  </select>
                </div>

                <div className={styles.toolbarRight}>
                  {/* Grid/List toggles */}
                  <div className={styles.viewToggleGroup}>
                    <button
                      type="button"
                      className={`${styles.viewToggleBtn} ${productViewMode === "list" ? styles.activeToggle : ""}`}
                      onClick={() => setProductViewMode("list")}
                      title="List View"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
                    </button>
                    <button
                      type="button"
                      className={`${styles.viewToggleBtn} ${productViewMode === "grid" ? styles.activeToggle : ""}`}
                      onClick={() => setProductViewMode("grid")}
                      title="Grid View"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
                    </button>
                  </div>

                  <button type="button" className={styles.premiumAddBtn} onClick={openAddModal}>
                    + Add Product
                  </button>
                </div>
              </div>

              {/* Render view */}
              {productViewMode === "list" ? (
                <div className={styles.tableWrapper}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Stock Level</th>
                        <th>Quick Modifier</th>
                        <th style={{ textAlign: "right" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProducts.length > 0 ? (
                        filteredProducts.map((p) => (
                          <tr key={p.id}>
                            <td className={styles.productCell}>
                              <img src={p.image} alt={p.name} />
                              <div>
                                <p className={styles.prodName}>{p.name}</p>
                                <p className={styles.prodId}>ID: {p.id.slice(0, 8).toUpperCase()}</p>
                              </div>
                            </td>
                            <td>{p.category}</td>
                            <td><strong>₹{p.price.toLocaleString("en-IN")}</strong></td>
                            <td>
                              <span className={`${styles.stockBadge} ${p.stock === 0 ? styles.stockLow : p.stock <= parseInt(lowStockThreshold) ? styles.stockLowAlert : styles.stockOk}`}>
                                {p.stock === 0 ? "Out of Stock" : `${p.stock} units`}
                              </span>
                            </td>
                            <td>
                              <div className={styles.quickRestockGrid}>
                                <button onClick={() => handleQuickStockChange(p, p.stock + 5)} title="Add 5 units">+5</button>
                                <button onClick={() => handleQuickStockChange(p, 0)} className={styles.clearStockBtn} title="Set out-of-stock">Set 0</button>
                              </div>
                            </td>
                            <td style={{ textAlign: "right" }}>
                              <div className={styles.tableActions}>
                                <button className={styles.editBtn} onClick={() => openEditModal(p)}>Edit</button>
                                <button className={styles.deleteBtn} onClick={() => setProductToDelete(p)}>Delete</button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={6} style={{ textAlign: "center", padding: "4rem", color: "var(--text-secondary)" }}>
                            <h3>No products found</h3>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className={styles.productsGrid}>
                  {filteredProducts.length > 0 ? (
                    filteredProducts.map((p) => (
                      <div key={p.id} className={styles.productGridCard}>
                        <div className={styles.productGridImageWrapper}>
                          <img src={p.image} alt={p.name} />
                          <span className={styles.productGridCategory}>{p.category}</span>
                          <span className={`${styles.productGridStockBadge} ${p.stock === 0 ? styles.gridStockOut : p.stock <= parseInt(lowStockThreshold) ? styles.gridStockLow : styles.gridStockOk}`}>
                            {p.stock === 0 ? "Out of Stock" : `${p.stock} units`}
                          </span>
                        </div>
                        <div className={styles.productGridDetails}>
                          <h4 className={styles.productGridTitle}>{p.name}</h4>
                          <p className={styles.productGridPrice}>₹{p.price.toLocaleString("en-IN")}</p>
                          
                          <div className={styles.gridInventoryActions}>
                            <span>Stock Adjust:</span>
                            <div className={styles.gridRestockButtons}>
                              <button onClick={() => handleQuickStockChange(p, p.stock + 5)} title="Add 5 units">+5</button>
                              <button onClick={() => handleQuickStockChange(p, 0)} className={styles.gridClearBtn} title="Set out-of-stock">Set 0</button>
                            </div>
                          </div>
                          
                          <div className={styles.productGridActions}>
                            <button className={styles.gridEditBtn} onClick={() => openEditModal(p)}>Edit</button>
                            <button className={styles.gridDeleteBtn} onClick={() => setProductToDelete(p)}>Delete</button>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className={styles.gridEmptyState}>
                      <h3>No products match these filters</h3>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 3: ORDERS LOGS */}
          {/* ======================================================== */}
          {activeTab === "orders" && (
            <div className={styles.tabPanel}>
              <div className={styles.actionRow}>
                <div>
                  <h2>Orders</h2>
                  <p className={styles.panelSubtitle}>Manage and track customer orders.</p>
                </div>
              </div>

              {/* Compact status summary chips */}
              <div className={styles.premiumChipsRow}>
                <button
                  type="button"
                  className={`${styles.premiumFilterChip} ${orderStatusFilter === "All" ? styles.activePremiumChip : ""}`}
                  onClick={() => setOrderStatusFilter("All")}
                >
                  <span>All Orders</span>
                  <span className={styles.chipCount}>{orders.length}</span>
                </button>
                <button
                  type="button"
                  className={`${styles.premiumFilterChip} ${orderStatusFilter === "Pending" ? styles.activePremiumChip : ""}`}
                  onClick={() => setOrderStatusFilter("Pending")}
                >
                  <span>Pending</span>
                  <span className={styles.chipCount}>{orders.filter((o) => o.status === "Pending").length}</span>
                </button>
                <button
                  type="button"
                  className={`${styles.premiumFilterChip} ${orderStatusFilter === "Processing" ? styles.activePremiumChip : ""}`}
                  onClick={() => setOrderStatusFilter("Processing")}
                >
                  <span>Processing</span>
                  <span className={styles.chipCount}>{orders.filter((o) => o.status === "Processing").length}</span>
                </button>
                <button
                  type="button"
                  className={`${styles.premiumFilterChip} ${orderStatusFilter === "Shipped" ? styles.activePremiumChip : ""}`}
                  onClick={() => setOrderStatusFilter("Shipped")}
                >
                  <span>Shipped</span>
                  <span className={styles.chipCount}>{orders.filter((o) => o.status === "Shipped").length}</span>
                </button>
                <button
                  type="button"
                  className={`${styles.premiumFilterChip} ${orderStatusFilter === "Delivered" ? styles.activePremiumChip : ""}`}
                  onClick={() => setOrderStatusFilter("Delivered")}
                >
                  <span>Delivered</span>
                  <span className={styles.chipCount}>{orders.filter((o) => o.status === "Delivered").length}</span>
                </button>
              </div>

              {/* Modern Action/Filter Toolbar */}
              <div className={styles.premiumToolbar}>
                <div className={styles.toolbarLeft} style={{ flexGrow: 1 }}>
                  <div className={styles.premiumSearchBox}>
                    <svg className={styles.searchIcon} xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                    <input
                      type="text"
                      placeholder="Search orders..."
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                    />
                  </div>
                </div>

                <div className={styles.toolbarCenter}>
                  <select value={orderStatusFilter} onChange={(e) => setOrderStatusFilter(e.target.value)} className={styles.premiumSelect}>
                    <option value="All">Status: All Orders</option>
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Out for Delivery">Out for Delivery</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>

                  <div className={styles.premiumDatePickerWrapper}>
                    <input
                      type="date"
                      value={orderDateFilter}
                      onChange={(e) => setOrderDateFilter(e.target.value)}
                      className={styles.premiumDatePicker}
                    />
                    {orderDateFilter && (
                      <button type="button" onClick={() => setOrderDateFilter("")} className={styles.premiumClearDate}>&times;</button>
                    )}
                  </div>
                </div>
              </div>

              {/* Table */}
              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Ordered Items</th>
                      <th>Date</th>
                      <th>Total</th>
                      <th>Payment</th>
                      <th>Status</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.length > 0 ? (
                      filteredOrders.map((order) => {
                        const dateText = new Date(order.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        });

                        return (
                          <tr key={order.id}>
                            <td><strong>#{order.id.slice(0, 8).toUpperCase()}</strong></td>
                            <td>{order.user.name}</td>
                            <td>
                              <div className={styles.orderItemThumbnails}>
                                {order.orderItems.slice(0, 3).map((item) => (
                                  <img
                                    key={item.id}
                                    src={item.product?.image || ""}
                                    alt={item.product?.name || "Product"}
                                    className={styles.orderMiniThumb}
                                    title={`${item.product?.name || "Product"} (x${item.quantity})`}
                                  />
                                ))}
                                {order.orderItems.length > 3 && (
                                  <span className={styles.orderMiniThumbMore}>+{order.orderItems.length - 3}</span>
                                )}
                              </div>
                            </td>
                            <td>{dateText}</td>
                            <td><strong>₹{order.total.toLocaleString("en-IN")}</strong></td>
                            <td><span className={styles.methodBadge}>{order.paymentMethod}</span></td>
                            <td>
                              <span className={`${styles.statusBadge} ${styles[order.status.toLowerCase().replace(/\s+/g, "")]}`}>
                                {order.status}
                              </span>
                            </td>
                            <td style={{ textAlign: "right" }}>
                              <button
                                className={styles.viewDetailsBtn}
                                onClick={() => setDrawerOrder(order)}
                              >
                                View Drawer
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={8} style={{ textAlign: "center", padding: "4rem", color: "var(--text-secondary)" }}>
                          <h3>No orders found</h3>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 4: CUSTOMERS DIRECTORY */}
          {/* ======================================================== */}
          {activeTab === "customers" && (
            <div className={styles.tabPanel}>
              <div className={styles.actionRow}>
                <div>
                  <h2>Customers</h2>
                  <p className={styles.panelSubtitle}>View and manage your store customers.</p>
                </div>
              </div>

              {/* Compact customer summary chips */}
              <div className={styles.premiumChipsRow}>
                <button
                  type="button"
                  className={`${styles.premiumFilterChip} ${customerFilter === "All" ? styles.activePremiumChip : ""}`}
                  onClick={() => setCustomerFilter("All")}
                >
                  <span>All Customers</span>
                  <span className={styles.chipCount}>{users.length}</span>
                </button>
                <button
                  type="button"
                  className={`${styles.premiumFilterChip} ${customerFilter === "Active" ? styles.activePremiumChip : ""}`}
                  onClick={() => setCustomerFilter("Active")}
                >
                  <span>Active</span>
                  <span className={styles.chipCount}>{users.filter((u) => u.ordersCount > 0).length}</span>
                </button>
                <button
                  type="button"
                  className={`${styles.premiumFilterChip} ${customerFilter === "VIP" ? styles.activePremiumChip : ""}`}
                  onClick={() => setCustomerFilter("VIP")}
                >
                  <span>VIP</span>
                  <span className={styles.chipCount}>{users.filter((u) => u.totalSpent >= 5000).length}</span>
                </button>
                <button
                  type="button"
                  className={`${styles.premiumFilterChip} ${customerFilter === "New" ? styles.activePremiumChip : ""}`}
                  onClick={() => setCustomerFilter("New")}
                >
                  <span>New</span>
                  <span className={styles.chipCount}>
                    {users.filter((u) => new Date(u.createdAt) >= new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length}
                  </span>
                </button>
              </div>

              {/* Modern Action/Filter Toolbar */}
              <div className={styles.premiumToolbar}>
                <div className={styles.toolbarLeft} style={{ flexGrow: 1 }}>
                  <div className={styles.premiumSearchBox}>
                    <svg className={styles.searchIcon} xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                    <input
                      type="text"
                      placeholder="Search customers..."
                      value={customerSearch}
                      onChange={(e) => setCustomerSearch(e.target.value)}
                    />
                  </div>
                </div>

                <div className={styles.toolbarCenter}>
                  <select value={customerFilter} onChange={(e) => setCustomerFilter(e.target.value)} className={styles.premiumSelect}>
                    <option value="All">All Customers</option>
                    <option value="Active">Active Buyers</option>
                    <option value="New">New Customers</option>
                    <option value="VIP">VIP Buyers</option>
                    <option value="Admin">Admin Staff</option>
                  </select>

                  <select value={customerSort} onChange={(e) => setCustomerSort(e.target.value)} className={styles.premiumSelect}>
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="highest_spending">Highest Spending</option>
                    <option value="most_orders">Most Orders</option>
                    <option value="name_az">Name A → Z</option>
                  </select>
                </div>
              </div>

              {/* Table */}
              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Customer Name</th>
                      <th>Email Address</th>
                      <th>Total Orders</th>
                      <th>Total Spend</th>
                      <th>Customer Tag</th>
                      <th>Joined Date</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCustomers.length > 0 ? (
                      filteredCustomers.map((c) => {
                        const isVip = c.totalSpent >= 5000;
                        const isActive = c.ordersCount > 0;
                        const isRecent = new Date(c.createdAt) >= new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
                        
                        let tag = "Inactive";
                        let tagClass = styles.tagInactive;
                        
                        if (c.role === "ADMIN") {
                          tag = "Admin Staff";
                          tagClass = styles.tagAdmin;
                        } else if (isVip) {
                          tag = "VIP Spender";
                          tagClass = styles.tagVip;
                        } else if (isActive) {
                          tag = "Active";
                          tagClass = styles.tagActive;
                        } else if (isRecent) {
                          tag = "New Customer";
                          tagClass = styles.tagNew;
                        }

                        return (
                          <tr key={c.id}>
                            <td>
                              <div className={styles.custCellAvatar}>
                                <div className={styles.custLetterAvatar}>
                                  {c.name.slice(0, 2).toUpperCase()}
                                </div>
                                <div className={styles.custNameAndBadge}>
                                  <strong>{c.name}</strong>
                                </div>
                              </div>
                            </td>
                            <td>{c.email}</td>
                            <td>{c.ordersCount} Orders</td>
                            <td><strong>₹{c.totalSpent.toLocaleString("en-IN")}</strong></td>
                            <td>
                              <span className={`${styles.customerTagBadge} ${tagClass}`}>
                                {tag}
                              </span>
                            </td>
                            <td>
                              {new Date(c.createdAt).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}
                            </td>
                            <td style={{ textAlign: "right" }}>
                              <div className={styles.tableActions}>
                                <button className={styles.editBtn} onClick={() => setSelectedCustomer(c)}>
                                  View Logs
                                </button>
                                {c.email !== adminEmail && (
                                  <button className={styles.toggleRoleBtn} onClick={() => handleToggleUserRole(c)}>
                                    Change Role
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={7} style={{ textAlign: "center", padding: "4rem", color: "var(--text-secondary)" }}>
                          <h3>No customers found</h3>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 5: ANALYTICS OVERVIEWS */}
          {/* ======================================================== */}
          {activeTab === "analytics" && stats && (
            <div className={styles.tabPanel}>
              <h2>Analytics Overview</h2>
              <p className={styles.panelSubtitle}>Key indicators of store sales and category performances.</p>

              <div className={styles.statsCardsGrid} style={{ marginTop: "1.5rem" }}>
                <div className={`${styles.statsCard} ${styles.blue}`}>
                  <span>Revenue Earned</span>
                  <h3>₹{stats.totalRevenue.toLocaleString("en-IN")}</h3>
                </div>
                <div className={`${styles.statsCard} ${styles.purple}`}>
                  <span>Transactions Logged</span>
                  <h3>{stats.totalOrders}</h3>
                </div>
                <div className={`${styles.statsCard} ${styles.green}`}>
                  <span>Average Order Value</span>
                  <h3>
                    ₹
                    {stats.totalOrders > 0
                      ? Math.round(stats.totalRevenue / stats.totalOrders).toLocaleString("en-IN")
                      : 0}
                  </h3>
                </div>
              </div>

              <div className={styles.analyticsGridsSplit}>
                {/* Best Selling Products */}
                <div className={styles.analyticsChartBlockCard}>
                  <h3>🔥 Top 5 Best-Selling Products</h3>
                  {bestSellers.length > 0 ? (
                    <div className={styles.bestSellersList}>
                      {bestSellers.map((item, idx) => (
                        <div key={item.id} className={styles.bestSellerItem}>
                          <span className={styles.bestSellerRank}>{idx + 1}</span>
                          <img src={item.image} alt={item.name} />
                          <div className={styles.bestSellerInfo}>
                            <p>{item.name}</p>
                            <small>{item.category} • ₹{item.price.toLocaleString("en-IN")}</small>
                          </div>
                          <span className={styles.bestSellerUnits}>{item.unitsSold} sold</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className={styles.noDataState}>No sales logs recorded.</div>
                  )}
                </div>

                {/* Category performance */}
                <div className={styles.analyticsChartBlockCard}>
                  <h3>📦 Category Sales Volume</h3>
                  {categoryPerformance.length > 0 ? (
                    <div className={styles.categoryBarChartList}>
                      {categoryPerformance.map((item) => {
                        const totalSold = Math.max(...categoryPerformance.map((c) => c.unitsSold), 1);
                        const percentage = (item.unitsSold / totalSold) * 100;
                        return (
                          <div key={item.category} className={styles.categoryBarItem}>
                            <div className={styles.barLabelFlex}>
                              <span>{item.category}</span>
                              <strong>₹{item.revenue.toLocaleString("en-IN")} ({item.unitsSold} units)</strong>
                            </div>
                            <div className={styles.analyticsBarBg}>
                              <div
                                className={styles.analyticsBarFill}
                                style={{ width: `${percentage}%` }}
                              ></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className={styles.noDataState}>No sales data available.</div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 6: SETTINGS FORM */}
          {/* ======================================================== */}
          {activeTab === "settings" && (
            <div className={styles.tabPanel}>
              <h2>Settings</h2>
              <p className={styles.panelSubtitle}>Configure your store metadata and preferences.</p>

              <form onSubmit={handleSaveSettings} className={styles.settingsForm}>
                <div className={styles.settingsFormSection}>
                  <h3>Store Settings</h3>
                  <div className={styles.formGrid}>
                    <div className={styles.formGroup}>
                      <label>Store Name</label>
                      <input type="text" value={storeName} onChange={(e) => setStoreName(e.target.value)} required />
                    </div>
                    <div className={styles.formGroup}>
                      <label>Contact Email</label>
                      <input type="email" value={storeEmail} onChange={(e) => setStoreEmail(e.target.value)} required />
                    </div>
                    <div className={styles.formGroup}>
                      <label>Contact Phone</label>
                      <input type="text" value={storePhone} onChange={(e) => setStorePhone(e.target.value)} required />
                    </div>
                    <div className={styles.formGroup}>
                      <label>Currency Code</label>
                      <select value={storeCurrency} onChange={(e) => setStoreCurrency(e.target.value)}>
                        <option value="INR (₹)">INR (₹)</option>
                        <option value="USD ($)">USD ($)</option>
                        <option value="EUR (€)">EUR (€)</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className={styles.settingsFormSection}>
                  <h3>Preferences</h3>
                  <div className={styles.formGrid}>
                    <div className={styles.formGroup}>
                      <label>Low-Stock Threshold Level</label>
                      <input
                        type="number"
                        value={lowStockThreshold}
                        onChange={(e) => setLowStockThreshold(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className={styles.settingsFormSection}>
                  <h3>Admin User Profile</h3>
                  <div className={styles.formGrid}>
                    <div className={styles.formGroup}>
                      <label>Display Name</label>
                      <input type="text" value={adminName} onChange={(e) => setAdminName(e.target.value)} required />
                    </div>
                    <div className={styles.formGroup}>
                      <label>Email Address</label>
                      <input type="email" value={adminEmail} disabled />
                      <small style={{ color: "var(--text-light)", marginTop: "0.25rem" }}>Email cannot be changed online</small>
                    </div>
                  </div>
                </div>

                <button type="submit" className={styles.saveSettingsButton}>
                  Save Settings
                </button>
              </form>
            </div>
          )}
        </main>
      </div>

      {/* ======================================================== */}
      {/* DRAWER: ORDER DETAILS SLIDER (SLIDES FROM RIGHT) */}
      {/* ======================================================== */}
      {drawerOrder && (
        <>
          <div className={styles.drawerBackdrop} onClick={() => setDrawerOrder(null)}></div>
          <div className={styles.detailsDrawer}>
            <div className={styles.drawerHeader}>
              <div>
                <h3>Order #{drawerOrder.id.slice(0, 8).toUpperCase()}</h3>
                <span>Placed on {new Date(drawerOrder.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
              </div>
              <button onClick={() => setDrawerOrder(null)} className={styles.drawerClose}>&times;</button>
            </div>

            <div className={styles.drawerBody}>
              
              {/* Order Status Update drop-down */}
              <div className={styles.drawerSection}>
                <h4>Modify Order Status</h4>
                <div className={styles.statusUpdateContainer}>
                  <select
                    value={drawerOrder.status}
                    onChange={(e) => handleUpdateOrderStatus(drawerOrder.id, e.target.value)}
                    className={`${styles.statusSelect} ${styles[drawerOrder.status.toLowerCase().replace(/\s+/g, "")]}`}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Out for Delivery">Out for Delivery</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              {/* Visual Order status timeline */}
              {drawerOrder.status === "Cancelled" ? (
                <div className={styles.cancelledTimelineBanner}>
                  ✕ Order has been Cancelled
                </div>
              ) : (
                <div className={styles.drawerSection}>
                  <h4>Status Timeline</h4>
                  <div className={styles.timelineTimeline}>
                    {STATUS_STEPS.map((step, idx) => {
                      const orderStepIndex = getOrderStatusIndex(drawerOrder.status);
                      const isComplete = idx <= orderStepIndex;
                      const isActive = idx === orderStepIndex;
                      return (
                        <div key={step} className={`${styles.timelineStepRow} ${isComplete ? styles.timelineCompleted : ""} ${isActive ? styles.timelineActive : ""}`}>
                          <div className={styles.timelineStepIconBg}>
                            {getTimelineStepIcon(step, isComplete)}
                          </div>
                          <div className={styles.timelineStepContent}>
                            <p className={styles.timelineStepTitle}>{step}</p>
                            <span className={styles.timelineStepDesc}>
                              {getTimelineStepDescription(step)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Customer Details */}
              <div className={styles.drawerSection}>
                <h4>Customer Profile</h4>
                <p><strong>Name:</strong> {drawerOrder.user.name}</p>
                <p><strong>Email:</strong> {drawerOrder.user.email}</p>
                <p><strong>Contact:</strong> {parseAddress(drawerOrder.address).phone || "Not specified"}</p>
              </div>

              {/* Delivery Details */}
              <div className={styles.drawerSection}>
                <h4>Shipping Address</h4>
                <div className={styles.drawerAddressBox}>
                  <p>{parseAddress(drawerOrder.address).name}</p>
                  <p>{parseAddress(drawerOrder.address).address}</p>
                  <p>
                    {parseAddress(drawerOrder.address).city}, {parseAddress(drawerOrder.address).state} - {parseAddress(drawerOrder.address).postalCode}
                  </p>
                </div>
              </div>

              {/* Items List */}
              <div className={styles.drawerSection}>
                <h4>Items Ordered</h4>
                <div className={styles.drawerItemsList}>
                  {drawerOrder.orderItems.map((item) => (
                    <div key={item.id} className={styles.drawerItemRow}>
                      <img src={item.product?.image || ""} alt={item.product?.name || "Product"} />
                      <div className={styles.drawerItemInfo}>
                        <p>{item.product?.name || "Product Name"}</p>
                        <small>₹{item.price.toLocaleString("en-IN")} x {item.quantity}</small>
                      </div>
                      <span>₹{(item.price * item.quantity).toLocaleString("en-IN")}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pricing breakdown summary */}
              <div className={styles.drawerSummarySection}>
                <div className={styles.summaryLine}>
                  <span>Subtotal</span>
                  <span>₹{drawerOrder.total.toLocaleString("en-IN")}</span>
                </div>
                <div className={styles.summaryLine}>
                  <span>Delivery Charges</span>
                  <span style={{ color: "var(--success-color)" }}>FREE</span>
                </div>
                <div className={`${styles.summaryLine} ${styles.summaryTotal}`}>
                  <span>Grand Total</span>
                  <span>₹{drawerOrder.total.toLocaleString("en-IN")}</span>
                </div>
              </div>

            </div>
          </div>
        </>
      )}

      {/* ======================================================== */}
      {/* MODAL: CUSTOMER INFORMATION DETAIL */}
      {/* ======================================================== */}
      {selectedCustomer && (
        <div className={styles.modalOverlay} onClick={() => setSelectedCustomer(null)}>
          <div className={styles.modalCard} onClick={(e) => e.stopPropagation()} style={{ maxWidth: "560px" }}>
            <div className={styles.modalHeader}>
              <h2>Customer Account Log</h2>
              <button onClick={() => setSelectedCustomer(null)}>&times;</button>
            </div>

            <div className={styles.customerModalDetails}>
              <div className={styles.custHeaderRow}>
                <div className={styles.custLargeAvatar}>
                  {selectedCustomer.name.slice(0, 2).toUpperCase()}
                </div>
                <div className={styles.custHeaderMeta}>
                  <h3>{selectedCustomer.name}</h3>
                  <p>{selectedCustomer.email}</p>
                  <span>Role: <strong>{selectedCustomer.role}</strong></span>
                </div>
              </div>

              <div className={styles.custStatsSplit}>
                <div className={styles.custStatItem}>
                  <span>Total Purchases</span>
                  <strong>{selectedCustomer.ordersCount} Orders</strong>
                </div>
                <div className={styles.custStatItem}>
                  <span>Total Spending</span>
                  <strong>₹{selectedCustomer.totalSpent.toLocaleString("en-IN")}</strong>
                </div>
                <div className={styles.custStatItem}>
                  <span>Join Date</span>
                  <span>
                    {new Date(selectedCustomer.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </div>

              {/* Show role promote/demote button if it's not the logged-in admin */}
              {selectedCustomer.email !== adminEmail && (
                <div style={{ marginTop: "1.5rem", textAlign: "right" }}>
                  <button
                    className={styles.toggleRoleModalBtn}
                    onClick={() => handleToggleUserRole(selectedCustomer)}
                  >
                    {selectedCustomer.role === "ADMIN" ? "Demote to standard Customer" : "Promote to Admin Privilege"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: PRODUCT DELETE CONFIRMATION */}
      {/* ======================================================== */}
      {productToDelete && (
        <div className={styles.modalOverlay} onClick={() => setProductToDelete(null)}>
          <div className={styles.modalCard} onClick={(e) => e.stopPropagation()} style={{ maxWidth: "400px" }}>
            <div className={styles.modalHeader}>
              <h2 style={{ color: "var(--danger-color)" }}>Confirm Deletion</h2>
              <button onClick={() => setProductToDelete(null)}>&times;</button>
            </div>
            <div className={styles.deleteModalBody}>
              <p>Are you sure you want to delete product <strong>"{productToDelete.name}"</strong>?</p>
              <small>This action is permanent and cannot be undone.</small>
              <div className={styles.formButtons} style={{ marginTop: "2rem" }}>
                <button type="button" onClick={() => setProductToDelete(null)} className={styles.cancelBtn}>
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={executeDeleteProduct}
                  className={styles.saveBtn}
                  style={{ backgroundColor: "var(--danger-color)" }}
                >
                  Delete Product
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: PRODUCT ADD / EDIT FORM */}
      {/* ======================================================== */}
      {productModalOpen && (
        <div className={styles.modalOverlay} onClick={() => setProductModalOpen(false)}>
          <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2>{editingProduct ? "Edit Product Details" : "Add New Store Product"}</h2>
              <button onClick={() => setProductModalOpen(false)}>&times;</button>
            </div>

            <form onSubmit={handleSaveProduct} className={styles.modalForm}>
              <div className={styles.formGroup}>
                <label>Product Name</label>
                <input
                  type="text"
                  placeholder="e.g. AeroBuds Pro Headphones"
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Description</label>
                <textarea
                  placeholder="Provide rich details of product specifications and features..."
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  required
                />
              </div>

              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label>Price (INR ₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="2499"
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Category</label>
                  <select value={prodCategory} onChange={(e) => setProdCategory(e.target.value)}>
                    <option value="Electronics">Electronics</option>
                    <option value="Fashion">Fashion</option>
                    <option value="Home">Home</option>
                    <option value="Accessories">Accessories</option>
                    <option value="Books">Books</option>
                  </select>
                </div>

                <div className={styles.formGroup} style={{ gridColumn: "span 2" }}>
                  <label>Image URL</label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/photo-..."
                    value={prodImage}
                    onChange={(e) => setProdImage(e.target.value)}
                    required
                  />
                </div>

                <div className={styles.formGroup} style={{ gridColumn: "span 2" }}>
                  <label>Stock Level Inventory</label>
                  <input
                    type="number"
                    placeholder="50"
                    value={prodStock}
                    onChange={(e) => setProdStock(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className={styles.formButtons}>
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className={styles.cancelBtn}
                >
                  Cancel
                </button>
                <button type="submit" className={styles.saveBtn} disabled={savingProduct}>
                  {savingProduct ? <span className={styles.loaderInline}></span> : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
