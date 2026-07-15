import type { ProductWithStore } from "@/lib/types/database";

export type CartItemRow = {
  id: string;
  user_id: string;
  product_id: string;
  quantity: number;
  color: string | null;
  size: string | null;
  created_at: string;
};

export type CartItemWithProduct = CartItemRow & {
  products: ProductWithStore;
};

export type WishlistItemRow = {
  id: string;
  user_id: string;
  product_id: string;
  created_at: string;
};

export type AddToCartOptions = {
  quantity?: number;
  color?: string | null;
  size?: string | null;
};
