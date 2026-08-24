"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import styles from "./Navbar.module.css";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<{ name: string; role: string } | null>(null);
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAdminPage = pathname?.startsWith("/admin") || false;

  const fetchSessionAndCounts = async () => {
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      if (data.user) {
        setUser(data.user);
        
        // Fetch cart count
        const cartRes = await fetch("/api/cart");
        const cartData = await cartRes.json();
        if (cartData.items) {
          setCartCount(cartData.items.reduce((sum: number, item: any) => sum + item.quantity, 0));
        }

        // Fetch wishlist count
        const wishlistRes = await fetch("/api/wishlist");
        const wishlistData = await wishlistRes.json();
        if (wishlistData.items) {
          setWishlistCount(wishlistData.items.length);
        }
      } else {
        setUser(null);
        setCartCount(0);
        setWishlistCount(0);
      }
    } catch (error) {
      console.error("Error fetching session/counts:", error);
    }
  };

  useEffect(() => {
    fetchSessionAndCounts();

    // Listen to custom events for real-time updates
    const handleCartUpdate = () => {
      fetch("/api/cart")
        .then((res) => res.json())
        .then((data) => {
          if (data.items) {
            setCartCount(data.items.reduce((sum: number, item: any) => sum + item.quantity, 0));
          }
        });
    };

    const handleWishlistUpdate = () => {
      fetch("/api/wishlist")
        .then((res) => res.json())
        .then((data) => {
          if (data.items) {
            setWishlistCount(data.items.length);
          }
        });
    };

    const handleAuthUpdate = () => {
      fetchSessionAndCounts();
    };

    window.addEventListener("cart-updated", handleCartUpdate);
    window.addEventListener("wishlist-updated", handleWishlistUpdate);
    window.addEventListener("auth-updated", handleAuthUpdate);

    return () => {
      window.removeEventListener("cart-updated", handleCartUpdate);
      window.removeEventListener("wishlist-updated", handleWishlistUpdate);
      window.removeEventListener("auth-updated", handleAuthUpdate);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setUser(null);
      setCartCount(0);
      setWishlistCount(0);
      
      // Dispatch auth update
      window.dispatchEvent(new Event("auth-updated"));
      
      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <header className={styles.header}>
      <div className={`${styles.navContainer} container`}>
        {/* Logo */}
        <Link href="/" className={styles.logo} onClick={() => setMobileMenuOpen(false)}>
          Shop<span>Sphere</span>
          {isAdminPage && <span className={styles.adminBadge}>Admin</span>}
        </Link>

        {/* Desktop Nav Links */}
        {!isAdminPage ? (
          <nav className={styles.desktopNav}>
            <Link href="/" className={styles.navLink}>Home</Link>
            <Link href="/#shop" className={styles.navLink}>Shop</Link>
            <Link href="/#categories" className={styles.navLink}>Categories</Link>
            
            {user?.role === "ADMIN" && (
              <Link href="/admin" className={`${styles.navLink} ${styles.adminLink}`}>
                Admin Panel
              </Link>
            )}
          </nav>
        ) : (
          <nav className={styles.desktopNav}>
            <Link href="/" className={styles.navLink}>← Back to Storefront</Link>
          </nav>
        )}

        {/* Action Buttons */}
        <div className={styles.actions}>
          {user ? (
            <>
              {!isAdminPage && user.role !== "ADMIN" && (
                <>
                  <Link href="/wishlist" className={styles.actionBtn} aria-label="Wishlist">
                    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
                    {wishlistCount > 0 && <span className={styles.badge}>{wishlistCount}</span>}
                  </Link>
                  <Link href="/cart" className={styles.actionBtn} aria-label="Cart">
                    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
                    {cartCount > 0 && <span className={styles.badge}>{cartCount}</span>}
                  </Link>
                </>
              )}
              <div className={styles.profileMenu}>
                <span className={styles.userName}>Hi, {user.name.split(" ")[0]}</span>
                {!isAdminPage && user.role !== "ADMIN" && <Link href="/orders" className={styles.profileLink}>Orders</Link>}
                <button onClick={handleLogout} className={styles.logoutBtn}>Logout</button>
              </div>
            </>
          ) : (
            <Link href="/auth" className={styles.loginBtn}>Sign In</Link>
          )}

          {/* Mobile Menu Toggle */}
          <button 
            className={styles.mobileToggle} 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" y1="12" x2="20" y2="12"></line><line x1="4" y1="6" x2="20" y2="6"></line><line x1="4" y1="18" x2="20" y2="18"></line></svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer menu */}
      {mobileMenuOpen && (
        <div className={styles.mobileDrawer}>
          <nav className={styles.mobileNav}>
            {!isAdminPage ? (
              <>
                <Link href="/" className={styles.mobileLink} onClick={() => setMobileMenuOpen(false)}>Home</Link>
                <Link href="/#shop" className={styles.mobileLink} onClick={() => setMobileMenuOpen(false)}>Shop</Link>
                <Link href="/#categories" className={styles.mobileLink} onClick={() => setMobileMenuOpen(false)}>Categories</Link>
                {user && (
                  <>
                    {user.role !== "ADMIN" && (
                      <Link href="/orders" className={styles.mobileLink} onClick={() => setMobileMenuOpen(false)}>My Orders</Link>
                    )}
                    {user.role === "ADMIN" && (
                      <Link href="/admin" className={`${styles.mobileLink} ${styles.adminLink}`} onClick={() => setMobileMenuOpen(false)}>
                        Admin Panel
                      </Link>
                    )}
                  </>
                )}
              </>
            ) : (
              <Link href="/" className={styles.mobileLink} onClick={() => setMobileMenuOpen(false)}>← Back to Storefront</Link>
            )}
            {user && (
              <button onClick={() => { handleLogout(); setMobileMenuOpen(false); }} className={styles.mobileLogoutBtn}>
                Logout
              </button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
