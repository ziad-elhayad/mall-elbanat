import type { CartItemWithProduct } from "@/lib/cart-wishlist/types";
import type { ProductWithStore } from "@/lib/types/database";

const CART_KEY = "mol-el-banat-cart";
const WISHLIST_KEY = "mol-el-banat-wishlist";

type StoredCartItem = {
  id: string;
  product_id: string;
  quantity: number;
  color: string | null;
  size: string | null;
  product: ProductWithStore;
};

function toCartRow(item: StoredCartItem): CartItemWithProduct {
  return {
    id: item.id,
    user_id: "local",
    product_id: item.product_id,
    quantity: item.quantity,
    color: item.color,
    size: item.size,
    created_at: new Date().toISOString(),
    products: item.product,
  };
}

export function loadLocalCart(): CartItemWithProduct[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const items = JSON.parse(raw) as StoredCartItem[];
    return items.map(toCartRow);
  } catch {
    return [];
  }
}

export function saveLocalCart(items: CartItemWithProduct[]) {
  if (typeof window === "undefined") return;
  const stored: StoredCartItem[] = items.map((item) => ({
    id: item.id,
    product_id: item.product_id,
    quantity: item.quantity,
    color: item.color,
    size: item.size,
    product: item.products,
  }));
  localStorage.setItem(CART_KEY, JSON.stringify(stored));
}

export function loadLocalWishlist(): ProductWithStore[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(WISHLIST_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as ProductWithStore[];
  } catch {
    return [];
  }
}

export function saveLocalWishlist(products: ProductWithStore[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(products));
}

/**
 * resolveProduct is no longer backed by mock data.
 * In local mode (no Supabase), the product object is stored inline
 * in localStorage so we don't need to look it up from a fallback array.
 */
export function resolveProduct(_productId: string): ProductWithStore | null {
  return null;
}

export function generateLocalId(): string {
  return `local-${crypto.randomUUID()}`;
}
