"use client";

import { useState, useEffect } from "react";
import styles from "./Toast.module.css";

interface ToastMessage {
  id: number;
  message: string;
  type: "success" | "error" | "warning" | "info";
  closing?: boolean;
}

export function showToast(message: string, type: "success" | "error" | "warning" | "info" = "success") {
  if (typeof window !== "undefined") {
    const event = new CustomEvent("toast-notification", {
      detail: { message, type },
    });
    window.dispatchEvent(event);
  }
}

export default function ToastContainer() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const handleToastEvent = (e: Event) => {
      const customEvent = e as CustomEvent<{
        message: string;
        type: "success" | "error" | "warning" | "info";
      }>;
      const { message, type } = customEvent.detail;

      const newToast: ToastMessage = {
        id: Date.now() + Math.random(),
        message,
        type,
      };

      setToasts((prev) => [...prev, newToast]);

      // Auto remove after 3.5 seconds
      setTimeout(() => {
        triggerClose(newToast.id);
      }, 3500);
    };

    window.addEventListener("toast-notification", handleToastEvent);
    return () => {
      window.removeEventListener("toast-notification", handleToastEvent);
    };
  }, []);

  const triggerClose = (id: number) => {
    setToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, closing: true } : t))
    );

    // Wait for fade-out animation (300ms) before filtering out of state
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 300);
  };

  if (toasts.length === 0) return null;

  return (
    <div className={styles.container}>
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`${styles.toast} ${styles[toast.type]} ${toast.closing ? styles.closing : ""}`}
          onClick={() => triggerClose(toast.id)}
        >
          <div className={styles.icon}>
            {toast.type === "success" && (
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            )}
            {toast.type === "error" && (
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            )}
            {toast.type === "warning" && (
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
            )}
            {toast.type === "info" && (
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
            )}
          </div>
          <span className={styles.message}>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}
