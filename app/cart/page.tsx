"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "./cart.module.css";
import { showToast } from "@/components/Toast";

interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  stock: number;
}

interface CartItem {
  id: string;
  productId: string;
  quantity: number;
  product: Product;
}

export default function CartPage() {
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchCart = async () => {
    try {
      const res = await fetch("/api/cart");
      if (res.status === 401) {
        router.push("/auth?redirect=/cart");
        return;
      }
      const data = await res.json();
      if (data.items) {
        setItems(data.items);
      }
    } catch (err) {
      console.error("Error loading cart:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    async function verifyUserAndLoad() {
      try {
        const checkRes = await fetch("/api/auth/me");
        const checkData = await checkRes.json();
        if (!checkData.user) {
          router.push("/auth?redirect=/cart");
          return;
        }
        if (checkData.user.role === "ADMIN") {
          showToast("Admins cannot perform customer shopping actions", "warning");
          router.push("/admin");
          return;
        }
        await fetchCart();
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    }
    verifyUserAndLoad();
  }, [router]);

  const handleUpdateQuantity = async (productId: string, currentQty: number, change: number, stock: number) => {
    const newQty = currentQty + change;
    if (newQty < 1) return;
    if (newQty > stock) {
      showToast(`Only ${stock} items left in stock`, "warning");
      return;
    }

    setUpdatingId(productId);
    try {
      const res = await fetch("/api/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity: newQty }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update quantity");

      setItems((prev) =>
        prev.map((item) => (item.productId === productId ? { ...item, quantity: newQty } : item))
      );

      // Trigger navbar badge count updates
      window.dispatchEvent(new Event("cart-updated"));
    } catch (error: any) {
      showToast(error.message, "error");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRemove = async (productId: string, name: string) => {
    try {
      const res = await fetch(`/api/cart?productId=${productId}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to remove item");

      setItems((prev) => prev.filter((item) => item.productId !== productId));
      showToast(`${name} removed from cart`, "success");
      
      // Update global badges
      window.dispatchEvent(new Event("cart-updated"));
    } catch (error: any) {
      showToast(error.message, "error");
    }
  };

  // Calculations
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shipping = subtotal > 1999 ? 0 : subtotal > 0 ? 99 : 0;
  const total = subtotal + shipping;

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
        <h1 className={styles.title}>Shopping Cart</h1>
        <p className={styles.subtitle}>You have {items.length} items in your cart</p>
      </div>

      {items.length > 0 ? (
        <div className={styles.layout}>
          {/* Cart Items List */}
          <div className={styles.itemsCol}>
            {items.map((item) => (
              <div key={item.id} className={styles.itemRow}>
                <div className={styles.imageWrapper}>
                  <img src={item.product.image} alt={item.product.name} className={styles.image} />
                </div>

                <div className={styles.details}>
                  <span className={styles.category}>{item.product.category}</span>
                  <h2 className={styles.itemName}>{item.product.name}</h2>
                  <p className={styles.unitPrice}>₹{item.product.price.toLocaleString("en-IN")} each</p>
                </div>

                <div className={styles.quantityCol}>
                  <div className={styles.qtyControls}>
                    <button
                      onClick={() => handleUpdateQuantity(item.productId, item.quantity, -1, item.product.stock)}
                      disabled={updatingId === item.productId || item.quantity <= 1}
                    >
                      -
                    </button>
                    <span className={styles.qtyNumber}>{item.quantity}</span>
                    <button
                      onClick={() => handleUpdateQuantity(item.productId, item.quantity, 1, item.product.stock)}
                      disabled={updatingId === item.productId || item.quantity >= item.product.stock}
                    >
                      +
                    </button>
                  </div>
                  {item.product.stock <= 5 && (
                    <span className={styles.lowStockWarning}>Only {item.product.stock} left</span>
                  )}
                </div>

                <div className={styles.priceCol}>
                  <span className={styles.subtotalPrice}>
                    ₹{(item.product.price * item.quantity).toLocaleString("en-IN")}
                  </span>
                </div>

                <button
                  className={styles.removeBtn}
                  onClick={() => handleRemove(item.productId, item.product.name)}
                  aria-label="Remove item"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                </button>
              </div>
            ))}

            <div className={styles.actionsRow}>
              <Link href="/#shop" className={styles.continueBtn}>
                ← Continue Shopping
              </Link>
            </div>
          </div>

          {/* Cart Summary Card */}
          <div className={styles.summaryCol}>
            <div className={styles.summaryCard}>
              <h2 className={styles.summaryTitle}>Order Summary</h2>

              <div className={styles.summaryLines}>
                <div className={styles.summaryLine}>
                  <span>Subtotal</span>
                  <span>₹{subtotal.toLocaleString("en-IN")}</span>
                </div>
                <div className={styles.summaryLine}>
                  <span>Shipping</span>
                  <span>{shipping === 0 ? "FREE" : `₹${shipping}`}</span>
                </div>
                {shipping > 0 && (
                  <p className={styles.shippingNotice}>
                    Add <strong>₹{(2000 - subtotal).toLocaleString("en-IN")}</strong> more to get free delivery!
                  </p>
                )}
                <div className={`${styles.summaryLine} ${styles.totalLine}`}>
                  <span>Total</span>
                  <span>₹{total.toLocaleString("en-IN")}</span>
                </div>
              </div>

              <Link href="/checkout" className={styles.checkoutBtn}>
                Proceed to Checkout
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>🛒</div>
          <h2>Your Cart is Empty</h2>
          <p>Your cart is waiting for something special. Explore our products and add them here!</p>
          <Link href="/#shop" className={styles.shopBtn}>Start Shopping</Link>
        </div>
      )}
    </div>
  );
}
