"use client";

import { useAuth } from "@/components/providers/AuthProvider";
import {
  generateLocalId,
  loadLocalCart,
  loadLocalWishlist,
  resolveProduct,
  saveLocalCart,
  saveLocalWishlist,
} from "@/lib/cart-wishlist/local-storage";
import type {
  AddToCartOptions,
  CartItemWithProduct,
} from "@/lib/cart-wishlist/types";
import { createClient } from "@/lib/supabase/client";
import type { ProductWithStore } from "@/lib/types/database";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

interface CartWishlistContextValue {
  cartItems: CartItemWithProduct[];
  wishlistProductIds: Set<string>;
  wishlistProducts: ProductWithStore[];
  cartCount: number;
  wishlistCount: number;
  isLoading: boolean;
  isReady: boolean;
  isLocalMode: boolean;
  error: string | null;
  actionError: string | null;
  pendingProductIds: Set<string>;
  addToCart: (productId: string, options?: AddToCartOptions) => Promise<boolean>;
  buyNow: (productId: string, options?: AddToCartOptions) => Promise<boolean>;
  updateCartQuantity: (cartItemId: string, quantity: number) => Promise<boolean>;
  removeFromCart: (cartItemId: string) => Promise<boolean>;
  toggleWishlist: (productId: string) => Promise<boolean>;
  removeFromWishlist: (productId: string) => Promise<boolean>;
  isInWishlist: (productId: string) => boolean;
  refresh: () => Promise<void>;
  cartSubtotal: number;
}

const CartWishlistContext = createContext<CartWishlistContextValue | null>(null);

function normalizeCartItems(data: unknown): CartItemWithProduct[] {
  if (!Array.isArray(data)) return [];
  return data
    .map((row) => {
      const item = row as CartItemWithProduct;
      if (!item?.products) return null;
      return item;
    })
    .filter(Boolean) as CartItemWithProduct[];
}

export function CartWishlistProvider({ children }: { children: React.ReactNode }) {
  const { user, isLoading: authLoading, isConfigured } = useAuth();
  const useLocalMode = !isConfigured;

  const [cartItems, setCartItems] = useState<CartItemWithProduct[]>([]);
  const [wishlistProducts, setWishlistProducts] = useState<ProductWithStore[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [pendingProductIds, setPendingProductIds] = useState<Set<string>>(
    new Set()
  );

  useEffect(() => {
    if (!actionError) return;
    const timer = setTimeout(() => setActionError(null), 4000);
    return () => clearTimeout(timer);
  }, [actionError]);

  const wishlistProductIds = useMemo(
    () => new Set(wishlistProducts.map((p) => p.id)),
    [wishlistProducts]
  );

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const cartSubtotal = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) => sum + Number(item.products.price) * item.quantity,
        0
      ),
    [cartItems]
  );

  const setPending = useCallback((productId: string, pending: boolean) => {
    setPendingProductIds((prev) => {
      const next = new Set(prev);
      if (pending) next.add(productId);
      else next.delete(productId);
      return next;
    });
  }, []);

  const fetchCart = useCallback(async (userId: string) => {
    const supabase = createClient();
    if (!supabase) return [];

    const { data, error: fetchError } = await supabase
      .from("cart_items")
      .select("*, products(*, stores(*))")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (fetchError) throw new Error(fetchError.message);
    return normalizeCartItems(data);
  }, []);

  const fetchWishlist = useCallback(async (userId: string) => {
    const supabase = createClient();
    if (!supabase) return [];

    const { data, error: fetchError } = await supabase
      .from("wishlist_items")
      .select("product_id, products(*, stores(*))")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (fetchError) throw new Error(fetchError.message);

    return (data ?? [])
      .map((row) => row.products as unknown as ProductWithStore)
      .filter(Boolean);
  }, []);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      if (useLocalMode) {
        setCartItems(loadLocalCart());
        setWishlistProducts(loadLocalWishlist());
        return;
      }

      if (!user) return;

      const [cart, wishlist] = await Promise.all([
        fetchCart(user.id),
        fetchWishlist(user.id),
      ]);
      setCartItems(cart);
      setWishlistProducts(wishlist);
    } catch (err) {
      setError(err instanceof Error ? err.message : "فشل تحميل السلة والمفضلة");
    } finally {
      setIsLoading(false);
    }
  }, [user, useLocalMode, fetchCart, fetchWishlist]);

  useEffect(() => {
    if (authLoading) return;
    refresh();
  }, [authLoading, refresh]);

  const addToCartLocal = useCallback(
    (productId: string, options?: AddToCartOptions): boolean => {
      const quantity = options?.quantity ?? 1;
      const color = options?.color ?? null;
      const size = options?.size ?? null;

      const product = resolveProduct(productId);
      if (!product) {
        setActionError("المنتج غير متاح. أضيفي بيانات Supabase في .env.local");
        return false;
      }

      let next = [...cartItems];
      const existing = next.find(
        (item) =>
          item.product_id === productId &&
          item.color === color &&
          item.size === size
      );

      if (existing) {
        next = next.map((item) =>
          item.id === existing.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        next.unshift({
          id: generateLocalId(),
          user_id: "local",
          product_id: productId,
          quantity,
          color,
          size,
          created_at: new Date().toISOString(),
          products: product,
        });
      }

      setCartItems(next);
      saveLocalCart(next);
      return true;
    },
    [cartItems]
  );

  const addToCart = useCallback(
    async (productId: string, options?: AddToCartOptions): Promise<boolean> => {
      setActionError(null);
      setPending(productId, true);
      const previousCart = cartItems;

      try {
        if (useLocalMode) {
          return addToCartLocal(productId, options);
        }

        if (!user) {
          setActionError("يرجى تسجيل الدخول أولًا");
          return false;
        }

        const quantity = options?.quantity ?? 1;
        const color = options?.color ?? null;
        const size = options?.size ?? null;

        const existing = cartItems.find(
          (item) =>
            item.product_id === productId &&
            item.color === color &&
            item.size === size
        );

        if (existing) {
          setCartItems((prev) =>
            prev.map((item) =>
              item.id === existing.id
                ? { ...item, quantity: item.quantity + quantity }
                : item
            )
          );
        }

        const supabase = createClient();
        if (!supabase) throw new Error("Supabase غير مهيأ");

        let query = supabase
          .from("cart_items")
          .select("id, quantity")
          .eq("user_id", user.id)
          .eq("product_id", productId);

        query = color === null ? query.is("color", null) : query.eq("color", color);
        query = size === null ? query.is("size", null) : query.eq("size", size);

        const { data: existingRow, error: findError } = await query.maybeSingle();
        if (findError) throw new Error(findError.message);

        if (existingRow) {
          const { error: updateError } = await supabase
            .from("cart_items")
            .update({ quantity: existingRow.quantity + quantity })
            .eq("id", existingRow.id)
            .eq("user_id", user.id);

          if (updateError) throw new Error(updateError.message);
        } else {
          const { error: insertError } = await supabase.from("cart_items").insert({
            user_id: user.id,
            product_id: productId,
            quantity,
            color,
            size,
          });

          if (insertError) throw new Error(insertError.message);
        }

        setCartItems(await fetchCart(user.id));
        return true;
      } catch (err) {
        if (!useLocalMode) setCartItems(previousCart);
        setActionError(err instanceof Error ? err.message : "فشل إضافة المنتج للسلة");
        return false;
      } finally {
        setPending(productId, false);
      }
    },
    [useLocalMode, user, cartItems, fetchCart, addToCartLocal, setPending]
  );

  const buyNow = useCallback(
    async (productId: string, options?: AddToCartOptions): Promise<boolean> => {
      setActionError(null);
      setPending(productId, true);

      try {
        const quantity = options?.quantity ?? 1;
        const color = options?.color ?? null;
        const size = options?.size ?? null;

        // Store buy-now data in sessionStorage
        sessionStorage.setItem('buyNowProduct', JSON.stringify({
          productId,
          quantity,
          color,
          size,
        }));

        // Add to cart
        const added = await addToCart(productId, options);
        
        if (added) {
          // Redirect to checkout
          window.location.href = '/checkout';
        }

        return added;
      } catch (err) {
        setActionError(err instanceof Error ? err.message : "فشل إتمام الشراء");
        return false;
      } finally {
        setPending(productId, false);
      }
    },
    [addToCart, setPending]
  );

  const removeFromCart = useCallback(
    async (cartItemId: string): Promise<boolean> => {
      setActionError(null);
      const previousCart = cartItems;
      const next = cartItems.filter((item) => item.id !== cartItemId);
      setCartItems(next);

      if (useLocalMode) {
        saveLocalCart(next);
        return true;
      }

      if (!user) return false;

      try {
        const supabase = createClient();
        if (!supabase) throw new Error("Supabase غير مهيأ");

        const { error: deleteError } = await supabase
          .from("cart_items")
          .delete()
          .eq("id", cartItemId)
          .eq("user_id", user.id);

        if (deleteError) throw new Error(deleteError.message);
        return true;
      } catch (err) {
        setCartItems(previousCart);
        setActionError(err instanceof Error ? err.message : "فشل إزالة المنتج");
        return false;
      }
    },
    [useLocalMode, user, cartItems]
  );

  const updateCartQuantity = useCallback(
    async (cartItemId: string, quantity: number): Promise<boolean> => {
      if (quantity < 1) return removeFromCart(cartItemId);

      setActionError(null);
      const previousCart = cartItems;
      const next = cartItems.map((item) =>
        item.id === cartItemId ? { ...item, quantity } : item
      );
      setCartItems(next);

      if (useLocalMode) {
        saveLocalCart(next);
        return true;
      }

      if (!user) return false;

      try {
        const supabase = createClient();
        if (!supabase) throw new Error("Supabase غير مهيأ");

        const { error: updateError } = await supabase
          .from("cart_items")
          .update({ quantity })
          .eq("id", cartItemId)
          .eq("user_id", user.id);

        if (updateError) throw new Error(updateError.message);
        return true;
      } catch (err) {
        setCartItems(previousCart);
        setActionError(err instanceof Error ? err.message : "فشل تحديث الكمية");
        return false;
      }
    },
    [useLocalMode, user, cartItems, removeFromCart]
  );

  const removeFromWishlist = useCallback(
    async (productId: string): Promise<boolean> => {
      setActionError(null);
      setPending(productId, true);
      const previousWishlist = wishlistProducts;
      const next = wishlistProducts.filter((p) => p.id !== productId);
      setWishlistProducts(next);

      if (useLocalMode) {
        saveLocalWishlist(next);
        setPending(productId, false);
        return true;
      }

      if (!user) {
        setPending(productId, false);
        return false;
      }

      try {
        const supabase = createClient();
        if (!supabase) throw new Error("Supabase غير مهيأ");

        const { error: deleteError } = await supabase
          .from("wishlist_items")
          .delete()
          .eq("user_id", user.id)
          .eq("product_id", productId);

        if (deleteError) throw new Error(deleteError.message);
        return true;
      } catch (err) {
        setWishlistProducts(previousWishlist);
        setActionError(
          err instanceof Error ? err.message : "فشل إزالة المنتج من المفضلة"
        );
        return false;
      } finally {
        setPending(productId, false);
      }
    },
    [useLocalMode, user, wishlistProducts, setPending]
  );

  const toggleWishlist = useCallback(
    async (productId: string): Promise<boolean> => {
      if (wishlistProductIds.has(productId)) {
        return removeFromWishlist(productId);
      }

      setActionError(null);
      setPending(productId, true);

      try {
        if (useLocalMode) {
          const product = resolveProduct(productId);
          if (!product) {
            setActionError("المنتج غير متاح. أضيفي بيانات Supabase في .env.local");
            return false;
          }
          const next = [product, ...wishlistProducts.filter((p) => p.id !== productId)];
          setWishlistProducts(next);
          saveLocalWishlist(next);
          return true;
        }

        if (!user) {
          setActionError("يرجى تسجيل الدخول أولًا");
          return false;
        }

        const previousWishlist = wishlistProducts;
        const supabase = createClient();
        if (!supabase) throw new Error("Supabase غير مهيأ");

        const { data: productData } = await supabase
          .from("products")
          .select("*, stores(*)")
          .eq("id", productId)
          .single();

        if (productData) {
          setWishlistProducts((prev) => {
            if (prev.some((p) => p.id === productId)) return prev;
            return [productData as ProductWithStore, ...prev];
          });
        }

        const { error: insertError } = await supabase
          .from("wishlist_items")
          .insert({ user_id: user.id, product_id: productId });

        if (insertError) {
          if (insertError.code === "23505") return true;
          throw new Error(insertError.message);
        }

        return true;
      } catch (err) {
        setActionError(
          err instanceof Error ? err.message : "فشل إضافة المنتج للمفضلة"
        );
        return false;
      } finally {
        setPending(productId, false);
      }
    },
    [
      useLocalMode,
      user,
      wishlistProductIds,
      removeFromWishlist,
      wishlistProducts,
      setPending,
    ]
  );

  const isInWishlist = useCallback(
    (productId: string) => wishlistProductIds.has(productId),
    [wishlistProductIds]
  );

  const value: CartWishlistContextValue = {
    cartItems,
    wishlistProductIds,
    wishlistProducts,
    cartCount,
    wishlistCount: wishlistProducts.length,
    isLoading: authLoading || isLoading,
    isReady: !authLoading && !isLoading && (useLocalMode || !!user),
    isLocalMode: useLocalMode,
    error,
    actionError,
    pendingProductIds,
    addToCart,
    buyNow,
    updateCartQuantity,
    removeFromCart,
    toggleWishlist,
    removeFromWishlist,
    isInWishlist,
    refresh,
    cartSubtotal,
  };

  return (
    <CartWishlistContext.Provider value={value}>
      {children}
    </CartWishlistContext.Provider>
  );
}

export function useCartWishlist() {
  const ctx = useContext(CartWishlistContext);
  if (!ctx) {
    throw new Error("useCartWishlist must be used within CartWishlistProvider");
  }
  return ctx;
}
