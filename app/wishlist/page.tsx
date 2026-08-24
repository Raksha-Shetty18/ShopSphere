"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "./wishlist.module.css";
import { showToast } from "@/components/Toast";

interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  stock: number;
}

interface WishlistItem {
  id: string;
  productId: string;
  product: Product;
}

export default function WishlistPage() {
  const router = useRouter();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchWishlist = async () => {
    try {
      const res = await fetch("/api/wishlist");
      if (res.status === 401) {
        router.push("/auth?redirect=/wishlist");
        return;
      }
      const data = await res.json();
      if (data.items) {
        setItems(data.items);
      }
    } catch (err) {
      console.error("Error loading wishlist:", err);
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
          router.push("/auth?redirect=/wishlist");
          return;
        }
        if (checkData.user.role === "ADMIN") {
          showToast("Admins cannot perform customer shopping actions", "warning");
          router.push("/admin");
          return;
        }
        await fetchWishlist();
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    }
    verifyUserAndLoad();
  }, [router]);

  const handleRemove = async (productId: string, name: string) => {
    try {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });

      if (!res.ok) throw new Error("Failed to remove item");

      setItems((prev) => prev.filter((item) => item.productId !== productId));
      showToast(`${name} removed from wishlist`, "success");
      
      // Update global badges
      window.dispatchEvent(new Event("wishlist-updated"));
    } catch (error: any) {
      showToast(error.message, "error");
    }
  };

  const handleMoveToCart = async (product: Product) => {
    if (product.stock === 0) {
      showToast(`${product.name} is currently out of stock`, "warning");
      return;
    }

    try {
      // 1. Add to cart
      const cartRes = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, quantity: 1 }),
      });

      if (!cartRes.ok) {
        const errData = await cartRes.json();
        throw new Error(errData.error || "Failed to add to cart");
      }

      // 2. Remove from wishlist
      await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id }),
      });

      setItems((prev) => prev.filter((item) => item.productId !== product.id));
      showToast(`Moved ${product.name} to cart`, "success");

      // Update badge states
      window.dispatchEvent(new Event("cart-updated"));
      window.dispatchEvent(new Event("wishlist-updated"));
    } catch (error: any) {
      showToast(error.message, "error");
    }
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
        <h1 className={styles.title}>My Wishlist</h1>
        <p className={styles.subtitle}>Manage your saved items</p>
      </div>

      {items.length > 0 ? (
        <div className={styles.grid}>
          {items.map((item) => (
            <div key={item.id} className={styles.card}>
              <div className={styles.imageWrapper}>
                <img src={item.product.image} alt={item.product.name} className={styles.image} />
                {item.product.stock === 0 && <span className={styles.outStock}>Out of Stock</span>}
              </div>

              <div className={styles.info}>
                <span className={styles.category}>{item.product.category}</span>
                <h2 className={styles.productName}>{item.product.name}</h2>
                <p className={styles.price}>₹{item.product.price.toLocaleString("en-IN")}</p>
                
                <div className={styles.btnRow}>
                  <button
                    className={styles.cartBtn}
                    onClick={() => handleMoveToCart(item.product)}
                    disabled={item.product.stock === 0}
                  >
                    Move to Cart
                  </button>
                  <button
                    className={styles.removeBtn}
                    onClick={() => handleRemove(item.product.id, item.product.name)}
                    aria-label="Remove item"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>❤️</div>
          <h2>Your Wishlist is Empty</h2>
          <p>Tap the heart icon on any product to save it here for later.</p>
          <Link href="/#shop" className={styles.shopBtn}>Start Shopping</Link>
        </div>
      )}
    </div>
  );
}
