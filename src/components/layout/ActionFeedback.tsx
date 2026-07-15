"use client";

import { useAuth } from "@/components/providers/AuthProvider";
import { useCartWishlist } from "@/components/providers/CartWishlistProvider";

export function ActionFeedback() {
  const { error: authError } = useAuth();
  const { actionError } = useCartWishlist();

  const message = actionError ?? authError;
  if (!message) return null;

  return (
    <div
      role="alert"
      style={{
        position: "fixed",
        bottom: 24,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 300,
        background: "var(--ink)",
        color: "#fff",
        padding: "12px 22px",
        borderRadius: "var(--radius-full)",
        fontSize: 14,
        fontWeight: 600,
        boxShadow: "var(--shadow-soft)",
        maxWidth: "min(560px, 90vw)",
        textAlign: "center",
        lineHeight: 1.6,
      }}
    >
      {message}
    </div>
  );
}
