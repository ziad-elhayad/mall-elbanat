import { createClient } from "@/lib/supabase/server";
import { OrdersClient } from "./OrdersClient";
import { redirect } from "next/navigation";

export default async function OrdersPage() {
  const supabase = await createClient();
  
  if (!supabase) redirect("/");

  // Fetch orders with customer profile info
  const { data: orders, error } = await supabase
    .from("orders")
    .select(`
      *,
      profile:profiles(full_name, email)
    `)
    .order("ordered_at", { ascending: false });

  if (error) {
    console.error("Error fetching orders:", error);
  }

  return (
    <OrdersClient initialOrders={orders || []} />
  );
}
