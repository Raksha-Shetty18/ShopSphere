"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "./orders.module.css";
import { showToast } from "@/components/Toast";

interface Product {
  id: string;
  name: string;
  image: string;
}

interface OrderItem {
  id: string;
  price: number;
  quantity: number;
  product: Product;
}

interface Order {
  id: string;
  total: number;
  address: string; // JSON string
  paymentMethod: string;
  status: string;
  createdAt: string;
  orderItems: OrderItem[];
}

const STATUS_STEPS = [
  "Placed",
  "Confirmed",
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  useEffect(() => {
    async function verifyUserAndLoad() {
      try {
        const checkRes = await fetch("/api/auth/me");
        const checkData = await checkRes.json();
        if (!checkData.user) {
          router.push("/auth?redirect=/orders");
          return;
        }
        if (checkData.user.role === "ADMIN") {
          showToast("Admins cannot perform customer shopping actions", "warning");
          router.push("/admin");
          return;
        }

        const res = await fetch("/api/orders");
        const data = await res.json();
        if (data.orders) {
          setOrders(data.orders);
          if (data.orders.length > 0) {
            setExpandedOrderId(data.orders[0].id); // expand first order by default
          }
        }
      } catch (err) {
        console.error("Error loading orders:", err);
      } finally {
        setLoading(false);
      }
    }
    verifyUserAndLoad();
  }, [router]);

  const parseAddress = (addressStr: string) => {
    try {
      return JSON.parse(addressStr);
    } catch (e) {
      return {
        name: "Customer",
        phone: "",
        address: addressStr,
        city: "",
        state: "",
        postalCode: "",
      };
    }
  };

  const getStatusIndex = (status: string) => {
    // Treat Cancelled as step 0 or handle separately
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
    <div className={`${styles.page} container`}>
      <div className={styles.header}>
        <h1 className={styles.title}>My Orders</h1>
        <p className={styles.subtitle}>Track and manage your order history</p>
      </div>

      {orders.length > 0 ? (
        <div className={styles.ordersList}>
          {orders.map((order) => {
            const addr = parseAddress(order.address);
            const statusIdx = getStatusIndex(order.status);
            const isExpanded = expandedOrderId === order.id;
            const dateStr = new Date(order.createdAt).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            });

            return (
              <div key={order.id} className={styles.orderCard}>
                {/* Header Summary */}
                <div
                  className={styles.orderSummary}
                  onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                >
                  <div className={styles.summaryGrid}>
                    <div>
                      <p className={styles.label}>Order ID</p>
                      <p className={styles.value}>#{order.id.slice(0, 8).toUpperCase()}</p>
                    </div>
                    <div>
                      <p className={styles.label}>Date Placed</p>
                      <p className={styles.value}>{dateStr}</p>
                    </div>
                    <div>
                      <p className={styles.label}>Total Amount</p>
                      <p className={styles.totalValue}>₹{order.total.toLocaleString("en-IN")}</p>
                    </div>
                    <div>
                      <p className={styles.label}>Status</p>
                      <span className={`${styles.statusBadge} ${styles[order.status.toLowerCase().replace(/\s+/g, "")]}`}>
                        {order.status}
                      </span>
                    </div>
                  </div>
                  <button className={styles.toggleBtn} aria-label="Expand order">
                    {isExpanded ? (
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="18 15 12 9 6 15"/></svg>
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="6 9 12 15 18 9"/></svg>
                    )}
                  </button>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className={styles.orderDetails}>
                    {/* Visual Progress Tracking timeline */}
                    {order.status === "Cancelled" ? (
                      <div className={styles.cancelledBanner}>
                        <p>This order has been cancelled.</p>
                      </div>
                    ) : (
                      <div className={styles.timelineWrapper}>
                        <h3 className={styles.sectionTitle}>Order Tracking</h3>
                        <div className={styles.timeline}>
                          {STATUS_STEPS.map((step, idx) => {
                            const isCompleted = idx <= statusIdx;
                            const isCurrent = idx === statusIdx;
                            return (
                              <div
                                key={step}
                                className={`${styles.timelineStep} ${isCompleted ? styles.completed : ""} ${isCurrent ? styles.current : ""}`}
                              >
                                <div className={styles.timelineDot}>
                                  {isCompleted && !isCurrent ? (
                                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                                  ) : (
                                    idx + 1
                                  )}
                                </div>
                                <span className={styles.timelineLabel}>{step}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className={styles.detailsGrid}>
                      {/* Products List */}
                      <div className={styles.itemsSection}>
                        <h3 className={styles.sectionTitle}>Items Ordered</h3>
                        <div className={styles.itemsList}>
                          {order.orderItems.map((item) => (
                            <div key={item.id} className={styles.itemRow}>
                              <img src={item.product.image} alt={item.product.name} />
                              <div className={styles.itemInfo}>
                                <p className={styles.itemName}>{item.product.name}</p>
                                <p className={styles.itemMeta}>
                                  ₹{item.price.toLocaleString("en-IN")} x {item.quantity}
                                </p>
                              </div>
                              <span className={styles.itemSubtotal}>
                                ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Delivery Address & Payments */}
                      <div className={styles.shippingSection}>
                        <h3 className={styles.sectionTitle}>Delivery Details</h3>
                        <div className={styles.addressBox}>
                          <p className={styles.shippingName}>{addr.name}</p>
                          <p className={styles.shippingText}>{addr.address}</p>
                          <p className={styles.shippingText}>
                            {addr.city}, {addr.state} - {addr.postalCode}
                          </p>
                          <p className={styles.shippingPhone}><strong>Phone:</strong> {addr.phone}</p>
                        </div>

                        <div className={styles.paymentBox}>
                          <p>
                            <strong>Payment Method:</strong>{" "}
                            {order.paymentMethod === "COD" ? "Cash on Delivery" : "Demo Payment"}
                          </p>
                          <p>
                            <strong>Total Amount:</strong> ₹{order.total.toLocaleString("en-IN")}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>📦</div>
          <h2>No Orders Yet</h2>
          <p>You haven't placed any orders yet. Discover our premium selections and start shopping!</p>
          <Link href="/#shop" className={styles.shopBtn}>Explore Catalog</Link>
        </div>
      )}
    </div>
  );
}
