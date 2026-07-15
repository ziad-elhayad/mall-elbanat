import { createClient } from "@/lib/supabase/server";
import { CustomersClient } from "./CustomersClient";
import { redirect } from "next/navigation";

export default async function CustomersPage() {
  const supabase = await createClient();
  
  if (!supabase) redirect("/");

  // Fetch profiles
  const { data: profiles, error } = await supabase
    .from("profiles")
    .select(`
      id,
      full_name,
      email,
      avatar_initial,
      created_at,
      is_blocked
    `)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching profiles:", error);
  }

  // Fetch orders to calculate totals per user
  const { data: orders } = await supabase
    .from("orders")
    .select("user_id, total");

  const customerStats: Record<string, { totalOrders: number; totalSpending: number }> = {};

  if (orders) {
    orders.forEach(order => {
      if (order.user_id) {
        if (!customerStats[order.user_id]) {
          customerStats[order.user_id] = { totalOrders: 0, totalSpending: 0 };
        }
        customerStats[order.user_id].totalOrders += 1;
        customerStats[order.user_id].totalSpending += Number(order.total);
      }
    });
  }

  // Combine data
  const customersData = (profiles || []).map(profile => ({
    ...profile,
    total_orders: customerStats[profile.id]?.totalOrders || 0,
    total_spending: customerStats[profile.id]?.totalSpending || 0
  }));

  return (
    <CustomersClient initialCustomers={customersData} />
  );
}
