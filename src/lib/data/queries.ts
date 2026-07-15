import { cache } from "react";
import {
  fallbackCategories,
  fallbackHeroStats,
  fallbackPromo,
  fallbackStores,
  fallbackSubcategories,
  fallbackTestimonials,
} from "@/lib/data/fallback";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type {
  Category,
  HeroStat,
  ProductWithStore,
  PromoBanner,
  Store,
  Subcategory,
  Testimonial,
} from "@/lib/types/database";

async function getSupabase() {
  if (!isSupabaseConfigured()) return null;
  return createClient();
}

export const getCategories = cache(async (): Promise<Category[]> => {
  const supabase = await getSupabase();
  if (!supabase) return fallbackCategories;

  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order");

  if (error || !data?.length) return fallbackCategories;
  return data;
});

export const getCategoryByKey = cache(async (key: string): Promise<Category | null> => {
  const supabase = await getSupabase();
  if (!supabase) {
    return fallbackCategories.find((c) => c.key === key) || null;
  }

  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("key", key)
    .single();

  if (error) {
    return fallbackCategories.find((c) => c.key === key) || null;
  }
  return data;
});

export const getSubcategories = cache(async (
  categoryKey: string
): Promise<Subcategory[]> => {
  const supabase = await getSupabase();
  if (!supabase) {
    return fallbackSubcategories.filter((s) => s.category_key === categoryKey);
  }

  const { data, error } = await supabase
    .from("subcategories")
    .select("*")
    .eq("category_key", categoryKey)
    .order("sort_order");

  if (error || !data?.length) {
    return fallbackSubcategories.filter((s) => s.category_key === categoryKey);
  }
  return data;
});

export const getStores = cache(async (): Promise<Store[]> => {
  const supabase = await getSupabase();
  if (!supabase) return fallbackStores;

  const { data, error } = await supabase.from("stores").select("*").order("name");

  if (error || !data?.length) return fallbackStores;
  return data;
});

export const getStoreBySlug = cache(async (slug: string): Promise<Store | null> => {
  const supabase = await getSupabase();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("stores")
    .select("*")
    .eq("slug", slug)
    .single();

  if (error) return null;
  return data;
});

export const getProducts = cache(async (options?: {
  featured?: boolean;
  limit?: number;
  categoryKey?: string;
  status?: string;
}): Promise<ProductWithStore[]> => {
  const supabase = await getSupabase();
  // Products ONLY come from the database — no fallback
  if (!supabase) return [];

  let query = supabase
    .from("products")
    .select("*, stores(*)")
    .eq("status", options?.status ?? "active");

  if (options?.featured) query = query.eq("is_featured", true);
  if (options?.categoryKey) query = query.eq("category_key", options.categoryKey);
  if (options?.limit) query = query.limit(options.limit);

  const { data, error } = await query.order("created_at", {
    ascending: false,
  });

  if (error || !data) return [];
  return data as ProductWithStore[];
});

export const getProductBySlug = cache(async (
  slug: string
): Promise<ProductWithStore | null> => {
  const supabase = await getSupabase();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("products")
    .select("*, stores(*)")
    .eq("slug", slug)
    .single();

  if (error) return null;
  return data as ProductWithStore;
});

export const getProductById = cache(async (
  id: string
): Promise<ProductWithStore | null> => {
  const supabase = await getSupabase();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("products")
    .select("*, stores(*)")
    .eq("id", id)
    .single();

  if (error) return null;
  return data as ProductWithStore;
});

export const getProductBySlugOrId = cache(async (
  identifier: string
): Promise<ProductWithStore | null> => {
  const supabase = await getSupabase();
  if (!supabase) return null;

  const value = decodeURIComponent(identifier).trim();
  if (!value) return null;

  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value
    );

  const query = supabase.from("products").select("*, stores(*)");
  const { data, error } = isUuid
    ? await query.or(`slug.eq.${value},id.eq.${value}`).maybeSingle()
    : await query.eq("slug", value).maybeSingle();

  if (error) return null;
  return data as ProductWithStore | null;
});

export async function getRelatedProducts(
  productId: string,
  categoryKey: string,
  limit = 4
): Promise<ProductWithStore[]> {
  const supabase = await getSupabase();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("products")
    .select("*, stores(*)")
    .eq("category_key", categoryKey)
    .eq("status", "active")
    .neq("id", productId)
    .limit(limit);

  if (error || !data) return [];
  return data as ProductWithStore[];
}

export async function getTestimonials(): Promise<Testimonial[]> {
  const supabase = await getSupabase();
  if (!supabase) return fallbackTestimonials;

  const { data, error } = await supabase
    .from("testimonials")
    .select("*")
    .order("sort_order");

  if (error || !data?.length) return fallbackTestimonials;
  return data;
}

export async function getHeroStats(): Promise<HeroStat[]> {
  const supabase = await getSupabase();
  if (!supabase) return fallbackHeroStats;

  const { data, error } = await supabase
    .from("hero_stats")
    .select("*")
    .order("sort_order");

  if (error || !data?.length) return fallbackHeroStats;
  return data;
}

export async function getActivePromoBanner(): Promise<PromoBanner | null> {
  const supabase = await getSupabase();
  if (!supabase) return fallbackPromo;

  const { data, error } = await supabase
    .from("promo_banners")
    .select("*")
    .eq("is_active", true)
    .limit(1)
    .single();

  if (error) return fallbackPromo;
  return data;
}

export async function getProductCount(categoryKey?: string): Promise<number> {
  const supabase = await getSupabase();
  if (!supabase) return 0;

  let query = supabase
    .from("products")
    .select("*", { count: "exact", head: true })
    .eq("status", "active");

  if (categoryKey) query = query.eq("category_key", categoryKey);

  const { count, error } = await query;
  if (error) return 0;
  return count ?? 0;
}

export async function getWishlistProducts(): Promise<ProductWithStore[]> {
  const supabase = await getSupabase();
  if (!supabase) return [];

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const { data, error } = await supabase
    .from("wishlist_items")
    .select("product_id, products(*, stores(*))")
    .eq("user_id", user.id);

  if (error || !data) return [];

  return data
    .map((item) => item.products as unknown as ProductWithStore)
    .filter(Boolean);
}

// â”€â”€ Admin queries (all statuses) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export async function getAdminProducts(): Promise<ProductWithStore[]> {
  const supabase = await getSupabase();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("products")
    .select("*, stores(*)")
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data as ProductWithStore[];
}

