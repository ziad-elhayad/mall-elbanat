import { createClient } from "@/lib/supabase/server";
import { CategoriesClient } from "./CategoriesClient";
import { redirect } from "next/navigation";

export default async function CategoriesPage() {
  const supabase = await createClient();
  
  if (!supabase) redirect("/");

  // Fetch categories
  const { data: categories, error } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order");

  if (error) {
    console.error("Error fetching categories:", error);
  }

  // Fetch product counts for each category
  const { data: products } = await supabase
    .from("products")
    .select("category_key");

  // Calculate counts manually since Supabase aggregate functions are tricky via PostgREST without custom RPC
  const productCounts: Record<string, number> = {};
  if (products) {
    products.forEach((p) => {
      productCounts[p.category_key] = (productCounts[p.category_key] || 0) + 1;
    });
  }

  return (
    <CategoriesClient 
      initialCategories={categories || []} 
      productCounts={productCounts} 
    />
  );
}
