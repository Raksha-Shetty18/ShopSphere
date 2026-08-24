"use client";

import { useState, useEffect } from "react";
import styles from "./page.module.css";
import ProductModal from "@/components/ProductModal";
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

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Filter States
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("recommended");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  
  // Wishlist item IDs cache to show highlighted heart on home cards
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      if (category !== "All") params.append("category", category);
      if (sort !== "recommended") params.append("sort", sort);
      if (inStockOnly) params.append("inStock", "true");
      if (minPrice) params.append("minPrice", minPrice);
      if (maxPrice) params.append("maxPrice", maxPrice);

      const res = await fetch(`/api/products?${params.toString()}`);
      const data = await res.json();
      if (data.products) {
        setProducts(data.products);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchWishlist = async () => {
    try {
      const res = await fetch("/api/wishlist");
      const data = await res.json();
      if (data.items) {
        setWishlistIds(data.items.map((item: any) => item.productId));
      }
    } catch (error) {
      console.error("Error fetching wishlist cache:", error);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [search, category, sort, inStockOnly, minPrice, maxPrice]);

  useEffect(() => {
    fetchWishlist();

    const handleWishlistUpdate = () => {
      fetchWishlist();
    };

    const handleOpenModalEvent = (e: Event) => {
      const customEvent = e as CustomEvent<Product>;
      setSelectedProduct(customEvent.detail);
    };

    window.addEventListener("wishlist-updated", handleWishlistUpdate);
    window.addEventListener("open-product-modal", handleOpenModalEvent as EventListener);

    return () => {
      window.removeEventListener("wishlist-updated", handleWishlistUpdate);
      window.removeEventListener("open-product-modal", handleOpenModalEvent as EventListener);
    };
  }, []);

  const handleAddToCart = async (product: Product, e: React.MouseEvent) => {
    e.stopPropagation(); // prevent opening details modal
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, quantity: 1 }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Must be logged in to shop");
      }

      showToast(`Added ${product.name} to cart`, "success");
      window.dispatchEvent(new Event("cart-updated"));
    } catch (error: any) {
      showToast(error.message, "error");
    }
  };

  const handleToggleWishlist = async (product: Product, e: React.MouseEvent) => {
    e.stopPropagation(); // prevent opening details modal
    try {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Must be logged in to modify wishlist");
      }

      showToast(
        data.added ? `${product.name} added to wishlist` : `${product.name} removed from wishlist`,
        "success"
      );
      window.dispatchEvent(new Event("wishlist-updated"));
    } catch (error: any) {
      showToast(error.message, "error");
    }
  };

  const handleResetFilters = () => {
    setSearch("");
    setCategory("All");
    setSort("recommended");
    setInStockOnly(false);
    setMinPrice("");
    setMaxPrice("");
  };

  const categories = [
    { name: "All", count: "15+", icon: "📦" },
    { name: "Electronics", count: "3", icon: "💻" },
    { name: "Fashion", count: "3", icon: "🧥" },
    { name: "Home", count: "3", icon: "🏠" },
    { name: "Accessories", count: "3", icon: "⌚" },
    { name: "Books", count: "3", icon: "📚" },
  ];

  return (
    <div className={styles.page}>
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={`${styles.heroContainer} container`}>
          <div className={styles.heroContent}>
            <span className={styles.badgePromo}>Winter Sale Active - 15% OFF</span>
            <h1 className={styles.heroTitle}>
              Shop Smarter.<br />Live Better.
            </h1>
            <p className={styles.heroSubtitle}>
              Discover premium quality products curated for your daily lifestyle. Fast delivery, secure checkout, and easy returns.
            </p>
            <div className={styles.heroActions}>
              <a href="#shop" className={styles.primaryHeroBtn}>Shop Now</a>
              <a href="#features" className={styles.secondaryHeroBtn}>Why Choose Us</a>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className={`${styles.features} container`}>
        <div className={styles.featureCard}>
          <div className={styles.featureIcon}>🛡️</div>
          <h3>Secure Shopping</h3>
          <p>PCI-compliant checkout safeguards all transactional details.</p>
        </div>
        <div className={styles.featureCard}>
          <div className={styles.featureIcon}>⚡</div>
          <h3>Fast Delivery</h3>
          <p>Dispatched within 24 hours. Free delivery for premium items.</p>
        </div>
        <div className={styles.featureCard}>
          <div className={styles.featureIcon}>🔄</div>
          <h3>Easy Returns</h3>
          <p>Not satisfied? Claim refunds with our 7-day returns policy.</p>
        </div>
        <div className={styles.featureCard}>
          <div className={styles.featureIcon}>💎</div>
          <h3>Quality Products</h3>
          <p>Every listing is certified to ensure maximum user satisfaction.</p>
        </div>
      </section>

      {/* Categories Cards Section */}
      <section id="categories" className={`${styles.categories} container`}>
        <div className={styles.sectionHeader}>
          <h2>Browse Categories</h2>
          <p>Find the best items tailored to your specific needs.</p>
        </div>
        <div className={styles.categoryGrid}>
          {categories.map((cat) => (
            <div
              key={cat.name}
              className={`${styles.categoryCard} ${category === cat.name ? styles.categoryActive : ""}`}
              onClick={() => {
                setCategory(cat.name);
                document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              <div className={styles.catIcon}>{cat.icon}</div>
              <h3>{cat.name}</h3>
              <span>{cat.count} Items</span>
            </div>
          ))}
        </div>
      </section>

      {/* Shop / Catalog Section */}
      <section id="shop" className={`${styles.shopSection} container`}>
        <div className={styles.sectionHeader}>
          <h2>Featured Products</h2>
          <p>Search and filter to explore our latest deals</p>
        </div>

        {/* Filter Controls Panel */}
        <div className={styles.filterPanel}>
          <div className={styles.searchBar}>
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className={styles.priceFilter}>
            <input
              type="number"
              placeholder="Min ₹"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
            />
            <span>to</span>
            <input
              type="number"
              placeholder="Max ₹"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </div>

          <div className={styles.checkboxFilter}>
            <label>
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
              />
              In Stock Only
            </label>
          </div>

          <div className={styles.sortContainer}>
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="recommended">Sort: Newest</option>
              <option value="price_asc">Price: Low → High</option>
              <option value="price_desc">Price: High → Low</option>
            </select>
          </div>

          {(search || category !== "All" || inStockOnly || minPrice || maxPrice || sort !== "recommended") && (
            <button className={styles.clearBtn} onClick={handleResetFilters}>
              Reset Filters
            </button>
          )}
        </div>

        {/* Catalog Grid */}
        {loading ? (
          <div className={styles.productGrid}>
            {[...Array(6)].map((_, i) => (
              <div key={i} className={`${styles.productCardSkeleton}`}>
                <div className={`${styles.skeletonImage} skeleton`}></div>
                <div className={`${styles.skeletonText} skeleton`} style={{ width: "80%" }}></div>
                <div className={`${styles.skeletonText} skeleton`} style={{ width: "40%" }}></div>
                <div className={`${styles.skeletonButton} skeleton`}></div>
              </div>
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className={styles.productGrid}>
            {products.map((product) => {
              const isWish = wishlistIds.includes(product.id);
              const discountPrice = Math.round(product.price * 1.15); // simulate standard markup
              return (
                <div
                  key={product.id}
                  className={styles.productCard}
                  onClick={() => setSelectedProduct(product)}
                >
                  <div className={styles.productImageWrapper}>
                    <img src={product.image} alt={product.name} className={styles.productImage} />
                    <button
                      className={`${styles.wishlistCardBtn} ${isWish ? styles.wishlistedCard : ""}`}
                      onClick={(e) => handleToggleWishlist(product, e)}
                      aria-label="Wishlist"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill={isWish ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
                    </button>
                    {product.stock === 0 && <span className={styles.outStockBadge}>Sold Out</span>}
                  </div>

                  <div className={styles.productInfo}>
                    <span className={styles.productCat}>{product.category}</span>
                    <h3 className={styles.productTitle}>{product.name}</h3>
                    <div className={styles.productRating}>
                      <span>★★★★★</span>
                      <small>4.8</small>
                    </div>
                    <div className={styles.productPriceRow}>
                      <div className={styles.priceCol}>
                        <span className={styles.productPrice}>₹{product.price.toLocaleString("en-IN")}</span>
                        <span className={styles.discountPrice}>₹{discountPrice.toLocaleString("en-IN")}</span>
                      </div>
                      <button
                        className={styles.addToCartCardBtn}
                        onClick={(e) => handleAddToCart(product, e)}
                        disabled={product.stock === 0}
                        aria-label="Add to cart"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>🔍</div>
            <h3>No Products Found</h3>
            <p>We couldn't find anything matching your filters. Try adjusting your settings.</p>
            <button className={styles.resetBtn} onClick={handleResetFilters}>
              Clear All Filters
            </button>
          </div>
        )}
      </section>

      {/* Special Offer Banner */}
      <section className={`${styles.promoBanner} container`}>
        <div className={styles.promoCard}>
          <div className={styles.promoDetails}>
            <span className={styles.promoTag}>Special Promotion</span>
            <h2>Exclusive First-Order Discount</h2>
            <p>Sign up today and get an instant <strong>15% discount</strong> on checkout for all products using COD or Demo payments.</p>
            <a href="/auth" className={styles.promoBtn}>Get Started Now</a>
          </div>
          <div className={styles.promoImage}>
            <img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=600&auto=format&fit=crop" alt="Promo" />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className={`${styles.footerContainer} container`}>
          <div className={styles.footerCol}>
            <h3>ShopSphere</h3>
            <p>Elevating your daily shopping experience with hand-picked premium items.</p>
          </div>
          <div className={styles.footerCol}>
            <h4>Categories</h4>
            <ul>
              <li><button onClick={() => { setCategory("Electronics"); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); }}>Electronics</button></li>
              <li><button onClick={() => { setCategory("Fashion"); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); }}>Fashion</button></li>
              <li><button onClick={() => { setCategory("Home"); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); }}>Home</button></li>
              <li><button onClick={() => { setCategory("Accessories"); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); }}>Accessories</button></li>
              <li><button onClick={() => { setCategory("Books"); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); }}>Books</button></li>
            </ul>
          </div>
          <div className={styles.footerCol}>
            <h4>Developer Links</h4>
            <ul>
              <li><a href="/auth">Register / Login</a></li>
              <li><a href="/admin">Admin Dashboard</a></li>
              <li><a href="#shop">Explore Catalog</a></li>
            </ul>
          </div>
        </div>
        <div className={styles.footerBottom}>
          <p>&copy; {new Date().getFullYear()} ShopSphere. Designed for modern living. All rights reserved.</p>
        </div>
      </footer>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          allProducts={products}
        />
      )}
    </div>
  );
}
