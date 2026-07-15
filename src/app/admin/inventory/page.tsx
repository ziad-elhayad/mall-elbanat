import { createClient } from "@/lib/supabase/server";
import { InventoryClient } from "./InventoryClient";
import { redirect } from "next/navigation";

export default async function InventoryPage() {
  const supabase = await createClient();
  
  if (!supabase) redirect("/");

  const { data: products, error } = await supabase
    .from("products")
    .select("id, name_ar, stock_qty, price, images, status, category_key")
    .order("stock_qty", { ascending: true }); // Show lowest stock first

  if (error) {
    console.error("Error fetching inventory products:", error);
  }

  return (
    <InventoryClient initialProducts={products || []} />
  );
}
