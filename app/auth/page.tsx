"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import styles from "./auth.module.css";

function AuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";

  const [activeTab, setActiveTab] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Check if already logged in
  useEffect(() => {
    async function checkSession() {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        if (data.user) {
          router.push(redirect);
        }
      } catch (err) {
        console.error(err);
      }
    }
    checkSession();
  }, [router, redirect]);

  // Reset messages when switching tabs
  const handleTabChange = (tab: "login" | "register") => {
    setActiveTab(tab);
    setError("");
    setSuccess("");
    setName("");
    setEmail("");
    setPassword("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    const url = activeTab === "login" ? "/api/auth/login" : "/api/auth/register";
    const body = activeTab === "login" ? { email, password } : { name, email, password };

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong. Please try again.");
      }

      if (activeTab === "register") {
        setSuccess("Account created successfully! Logging you in...");
        setTimeout(() => {
          window.location.href = redirect; // hard reload to refresh navbar state
        }, 1000);
      } else {
        setSuccess("Login successful! Redirecting...");
        setTimeout(() => {
          window.location.href = redirect; // hard reload to refresh navbar state
        }, 1000);
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.authContainer}>
      <div className={styles.authCard}>
        <div className={styles.logoWrapper}>
          <Link href="/" className={styles.logo}>
            Shop<span>Sphere</span>
          </Link>
          <p className={styles.subtitle}>Your premium shopping destination</p>
        </div>

        <div className={styles.tabHeader}>
          <button
            className={`${styles.tabBtn} ${activeTab === "login" ? styles.activeTab : ""}`}
            onClick={() => handleTabChange("login")}
            type="button"
          >
            Sign In
          </button>
          <button
            className={`${styles.tabBtn} ${activeTab === "register" ? styles.activeTab : ""}`}
            onClick={() => handleTabChange("register")}
            type="button"
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {error && <div className={styles.alertError}>{error}</div>}
          {success && <div className={styles.alertSuccess}>{success}</div>}

          {activeTab === "register" && (
            <div className={styles.inputGroup}>
              <label htmlFor="name">Full Name</label>
              <input
                id="name"
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={loading}
                autoComplete="name"
              />
            </div>
          )}

          <div className={styles.inputGroup}>
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
              autoComplete="email"
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
              autoComplete={activeTab === "login" ? "current-password" : "new-password"}
            />
          </div>

          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading ? <span className={styles.spinner}></span> : activeTab === "login" ? "Sign In" : "Sign Up"}
          </button>
        </form>

        <div className={styles.demoCredentials}>
          <p className={styles.demoTitle}>Demo Credentials</p>
          <div className={styles.demoItems}>
            <p><strong>Admin:</strong> admin@shopsphere.com | admin123</p>
            <p><strong>Customer:</strong> user@shopsphere.com | user123</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={
      <div className={styles.authContainer}>
        <div className={styles.loadingSpinner}></div>
      </div>
    }>
      <AuthForm />
    </Suspense>
  );
}
