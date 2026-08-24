"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "./checkout.module.css";
import { showToast } from "@/components/Toast";

interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
}

interface CartItem {
  id: string;
  quantity: number;
  product: Product;
}

export default function CheckoutPage() {
  const router = useRouter();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form Fields
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("COD");

  useEffect(() => {
    async function verifyUserAndLoad() {
      try {
        const checkRes = await fetch("/api/auth/me");
        const checkData = await checkRes.json();
        if (!checkData.user) {
          router.push("/auth?redirect=/checkout");
          return;
        }
        if (checkData.user.role === "ADMIN") {
          showToast("Admins cannot perform customer shopping actions", "warning");
          router.push("/admin");
          return;
        }

        const res = await fetch("/api/cart");
        const data = await res.json();
        if (data.items) {
          setCartItems(data.items);
          if (data.items.length === 0) {
            showToast("Your cart is empty. Please add items before checkout", "warning");
            router.push("/cart");
          }
        }
      } catch (err) {
        console.error("Error fetching checkout details:", err);
      } finally {
        setLoading(false);
      }
    }
    verifyUserAndLoad();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !address || !city || !state || !postalCode) {
      showToast("Please fill in all shipping details", "warning");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          address,
          city,
          state,
          postalCode,
          paymentMethod,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to place order. Please try again.");
      }

      showToast("Order placed successfully!", "success");
      
      // Update cart count badge
      window.dispatchEvent(new Event("cart-updated"));
      
      // Redirect to orders history
      router.push("/orders");
    } catch (error: any) {
      showToast(error.message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const subtotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shipping = subtotal > 1999 ? 0 : 99;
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
        <h1 className={styles.title}>Checkout</h1>
        <p className={styles.subtitle}>Complete your purchase</p>
      </div>

      <div className={styles.layout}>
        {/* Checkout Form */}
        <form onSubmit={handleSubmit} className={styles.formCol}>
          <div className={styles.sectionCard}>
            <h2 className={styles.sectionTitle}>1. Shipping Information</h2>
            
            <div className={styles.inputGrid}>
              <div className={styles.inputGroup} style={{ gridColumn: "span 2" }}>
                <label htmlFor="fullName">Full Name</label>
                <input
                  id="fullName"
                  type="text"
                  placeholder="Enter full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className={styles.inputGroup} style={{ gridColumn: "span 2" }}>
                <label htmlFor="phoneNumber">Phone Number</label>
                <input
                  id="phoneNumber"
                  type="tel"
                  placeholder="10-digit phone number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>

              <div className={styles.inputGroup} style={{ gridColumn: "span 2" }}>
                <label htmlFor="addressLine">Street Address</label>
                <input
                  id="addressLine"
                  type="text"
                  placeholder="Flat/House No., Colony, Street"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                />
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="city">City</label>
                <input
                  id="city"
                  type="text"
                  placeholder="City"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                />
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="state">State</label>
                <input
                  id="state"
                  type="text"
                  placeholder="State"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  required
                />
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="postal">Postal Code (PIN)</label>
                <input
                  id="postal"
                  type="text"
                  placeholder="6-digit PIN"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  required
                />
              </div>
            </div>
          </div>

          <div className={styles.sectionCard}>
            <h2 className={styles.sectionTitle}>2. Payment Method</h2>
            
            <div className={styles.paymentOptions}>
              <label className={`${styles.paymentLabel} ${paymentMethod === "COD" ? styles.paymentActive : ""}`}>
                <input
                  type="radio"
                  name="payment"
                  value="COD"
                  checked={paymentMethod === "COD"}
                  onChange={() => setPaymentMethod("COD")}
                />
                <div className={styles.paymentInfo}>
                  <p className={styles.paymentName}>Cash on Delivery (COD)</p>
                  <p className={styles.paymentDesc}>Pay in cash when your package is delivered.</p>
                </div>
              </label>

              <label className={`${styles.paymentLabel} ${paymentMethod === "DEMO" ? styles.paymentActive : ""}`}>
                <input
                  type="radio"
                  name="payment"
                  value="DEMO"
                  checked={paymentMethod === "DEMO"}
                  onChange={() => setPaymentMethod("DEMO")}
                />
                <div className={styles.paymentInfo}>
                  <p className={styles.paymentName}>Demo Payment (Test)</p>
                  <p className={styles.paymentDesc}>Simulates card checking. (No real money deducted)</p>
                </div>
              </label>
            </div>
          </div>

          <button type="submit" className={styles.placeOrderBtn} disabled={submitting}>
            {submitting ? <span className={styles.loadingSpinner}></span> : `Place Order (₹${total.toLocaleString("en-IN")})`}
          </button>
        </form>

        {/* Order Summary Summary Panel */}
        <div className={styles.summaryCol}>
          <div className={styles.summaryCard}>
            <h2 className={styles.summaryTitle}>Your Items</h2>
            
            <div className={styles.itemsList}>
              {cartItems.map((item) => (
                <div key={item.id} className={styles.summaryItem}>
                  <img src={item.product.image} alt={item.product.name} />
                  <div className={styles.itemInfo}>
                    <p className={styles.itemName}>{item.product.name}</p>
                    <p className={styles.itemQty}>Qty: {item.quantity}</p>
                  </div>
                  <span className={styles.itemPrice}>
                    ₹{(item.product.price * item.quantity).toLocaleString("en-IN")}
                  </span>
                </div>
              ))}
            </div>

            <div className={styles.totalsSection}>
              <div className={styles.summaryLine}>
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString("en-IN")}</span>
              </div>
              <div className={styles.summaryLine}>
                <span>Shipping</span>
                <span>{shipping === 0 ? "FREE" : `₹${shipping}`}</span>
              </div>
              <div className={`${styles.summaryLine} ${styles.totalLine}`}>
                <span>Total</span>
                <span>₹{total.toLocaleString("en-IN")}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
