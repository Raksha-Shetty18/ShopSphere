"use client";

import { useState, useEffect } from "react";
import styles from "./ProductModal.module.css";
import { showToast } from "@/components/Toast";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  stock: number;
}

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  allProducts: Product[];
}

export default function ProductModal({ product, onClose, allProducts }: ProductModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [activeTab, setActiveTab] = useState<"desc" | "spec">("desc");

  // Capture the product ID for the useEffect hook to avoid closure nullability warnings
  const prodId = product?.id;

  useEffect(() => {
    if (prodId) {
      setQuantity(1);
      setActiveTab("desc");
      
      // Check if product is in wishlist
      fetch("/api/wishlist")
        .then((res) => res.json())
        .then((data) => {
          if (data.items) {
            const exists = data.items.some((item: any) => item.productId === prodId);
            setIsWishlisted(exists);
          }
        })
        .catch(console.error);
    }
  }, [prodId]);

  if (!product) return null;

  // Destructure properties to immutable local constants to guarantee type-safety
  const { id, name, description, price, category, image, stock } = product;

  const relatedProducts = allProducts
    .filter((p) => p.category === category && p.id !== id)
    .slice(0, 3);

  const handleQuantityChange = (val: number) => {
    if (val < 1) return;
    if (val > stock) {
      showToast(`Only ${stock} items left in stock`, "warning");
      return;
    }
    setQuantity(val);
  };

  const handleAddToCart = async (buyNow = false) => {
    setIsAdding(true);
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: id, quantity }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Must be logged in to shop");
      }

      showToast(`${quantity}x ${name} added to cart`, "success");
      
      // Trigger cart count update event
      window.dispatchEvent(new Event("cart-updated"));

      if (buyNow) {
        window.location.href = "/cart";
      } else {
        onClose();
      }
    } catch (error: any) {
      showToast(error.message, "error");
    } finally {
      setIsAdding(false);
    }
  };

  const handleToggleWishlist = async () => {
    try {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: id }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Must be logged in to modify wishlist");
      }

      setIsWishlisted(data.added);
      showToast(
        data.added ? `${name} added to wishlist` : `${name} removed from wishlist`,
        "success"
      );
      
      // Trigger wishlist count update event
      window.dispatchEvent(new Event("wishlist-updated"));
    } catch (error: any) {
      showToast(error.message, "error");
    }
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
        <button className={styles.closeBtn} onClick={onClose} aria-label="Close modal">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>

        <div className={styles.modalBody}>
          {/* Product Media Column */}
          <div className={styles.mediaCol}>
            <div className={styles.imageWrapper}>
              <img src={image} alt={name} className={styles.mainImage} />
            </div>
          </div>

          {/* Product Detail Column */}
          <div className={styles.detailsCol}>
            <div className={styles.infoHead}>
              <span className={styles.category}>{category}</span>
              <h2 className={styles.title}>{name}</h2>
              <div className={styles.rating}>
                <div className={styles.stars}>★★★★★</div>
                <span className={styles.reviews}>(4.8 rating)</span>
              </div>
              <div className={styles.priceContainer}>
                <span className={styles.price}>₹{price.toLocaleString("en-IN")}</span>
                <span className={styles.tag}>Free Delivery</span>
              </div>
            </div>

            {/* Tabs (Description / Shipping) */}
            <div className={styles.tabs}>
              <button
                className={`${styles.tabLink} ${activeTab === "desc" ? styles.activeTab : ""}`}
                onClick={() => setActiveTab("desc")}
              >
                Description
              </button>
              <button
                className={`${styles.tabLink} ${activeTab === "spec" ? styles.activeTab : ""}`}
                onClick={() => setActiveTab("spec")}
              >
                Stock & Delivery
              </button>
            </div>

            <div className={styles.tabContent}>
              {activeTab === "desc" ? (
                <p className={styles.description}>{description}</p>
              ) : (
                <div className={styles.specifications}>
                  <p><strong>Stock Status:</strong> {stock > 0 ? `${stock} items available` : "Out of Stock"}</p>
                  <p><strong>Shipping Time:</strong> Dispatched within 24 hours. Delivered in 3-5 business days.</p>
                  <p><strong>Returns:</strong> 7-day easy returns policy.</p>
                </div>
              )}
            </div>

            {/* Actions Section */}
            {stock > 0 ? (
              <div className={styles.actionsBox}>
                <div className={styles.qtyContainer}>
                  <span className={styles.qtyLabel}>Quantity:</span>
                  <div className={styles.qtyControls}>
                    <button onClick={() => handleQuantityChange(quantity - 1)}>-</button>
                    <span>{quantity}</span>
                    <button onClick={() => handleQuantityChange(quantity + 1)}>+</button>
                  </div>
                </div>

                <div className={styles.btnRow}>
                  <button
                    className={styles.addCartBtn}
                    onClick={() => handleAddToCart(false)}
                    disabled={isAdding}
                  >
                    Add to Cart
                  </button>
                  <button
                    className={styles.buyNowBtn}
                    onClick={() => handleAddToCart(true)}
                    disabled={isAdding}
                  >
                    Buy Now
                  </button>
                  <button
                    className={`${styles.wishlistBtn} ${isWishlisted ? styles.wishlisted : ""}`}
                    onClick={handleToggleWishlist}
                    aria-label="Toggle wishlist"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill={isWishlisted ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
                  </button>
                </div>
              </div>
            ) : (
              <div className={styles.outOfStockBanner}>
                <p>Temporarily Out of Stock</p>
                <button
                  className={`${styles.wishlistBtnFull} ${isWishlisted ? styles.wishlisted : ""}`}
                  onClick={handleToggleWishlist}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill={isWishlisted ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
                  {isWishlisted ? "Wishlisted" : "Add to Wishlist for Stock Alerts"}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Related Products Grid */}
        {relatedProducts.length > 0 && (
          <div className={styles.relatedSection}>
            <h3 className={styles.relatedTitle}>You May Also Like</h3>
            <div className={styles.relatedGrid}>
              {relatedProducts.map((p) => (
                <div
                  key={p.id}
                  className={styles.relatedCard}
                  onClick={() => {
                    // Quick state force trigger
                    window.dispatchEvent(
                      new CustomEvent("toast-notification", {
                        detail: { message: `Viewing ${p.name}`, type: "info" },
                      })
                    );
                    // Open p in place
                    onClose();
                    setTimeout(() => {
                      const event = new CustomEvent("open-product-modal", { detail: p });
                      window.dispatchEvent(event);
                    }, 50);
                  }}
                >
                  <img src={p.image} alt={p.name} className={styles.relatedImage} />
                  <div className={styles.relatedInfo}>
                    <p className={styles.relatedName}>{p.name}</p>
                    <p className={styles.relatedPrice}>₹{p.price.toLocaleString("en-IN")}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
