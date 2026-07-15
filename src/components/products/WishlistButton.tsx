"use client";

import { useState } from "react";
import { useCartWishlist } from "@/components/providers/CartWishlistProvider";

interface WishlistButtonProps {
  productId: string;
  className?: string;
}

export function WishlistButton({ productId, className = "wish-btn" }: WishlistButtonProps) {
  const { isInWishlist, toggleWishlist, pendingProductIds } = useCartWishlist();
  const [pop, setPop] = useState(false);

  const active = isInWishlist(productId);
  const pending = pendingProductIds.has(productId);

  const handleClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();

    const success = await toggleWishlist(productId);
    if (success) {
      setPop(true);
      setTimeout(() => setPop(false), 350);
    }
  };

  return (
    <button
      type="button"
      className={`${className}${active ? " active" : ""}${pop ? " pop" : ""}`}
      onClick={handleClick}
      disabled={pending}
      aria-label={active ? "إزالة من المفضلة" : "أضيفي للمفضلة"}
      aria-pressed={active}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12.1 20.5c-.2 0-.4-.1-.6-.2C7 17 3.5 13.7 3.5 9.9 3.5 7.2 5.6 5 8.3 5c1.5 0 2.9.7 3.8 1.9C13 5.7 14.4 5 15.9 5c2.7 0 4.8 2.2 4.8 4.9 0 3.8-3.5 7.1-8 10.4-.2.1-.4.2-.6.2z" />
      </svg>
    </button>
  );
}
