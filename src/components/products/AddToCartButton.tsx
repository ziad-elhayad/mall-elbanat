"use client";

import { useState } from "react";
import { useCartWishlist } from "@/components/providers/CartWishlistProvider";
import type { AddToCartOptions } from "@/lib/cart-wishlist/types";

interface AddToCartButtonProps {
  productId: string;
  options?: AddToCartOptions;
  className?: string;
  children?: React.ReactNode;
  onAdded?: () => void;
  disabled?: boolean;
}

export function AddToCartButton({
  productId,
  options,
  className = "qa-btn",
  children = "أضيفي للسلة",
  onAdded,
  disabled = false,
}: AddToCartButtonProps) {
  const { addToCart, pendingProductIds } = useCartWishlist();
  const [justAdded, setJustAdded] = useState(false);
  const pending = pendingProductIds.has(productId);

  const handleClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();

    const success = await addToCart(productId, options);
    if (success) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 600);
      onAdded?.();
    }
  };

  const label = pending
    ? "جاري الإضافة..."
    : justAdded
      ? "تمت الإضافة ✓"
      : children;

  return (
    <button
      type="button"
      className={className}
      onClick={handleClick}
      disabled={pending || disabled}
      aria-busy={pending}
    >
      {label}
    </button>
  );
}
