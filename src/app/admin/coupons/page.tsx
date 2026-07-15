import { createClient } from "@/lib/supabase/server";
import { CouponsClient } from "./CouponsClient";
import { redirect } from "next/navigation";

export default async function CouponsPage() {
  const supabase = await createClient();
  
  if (!supabase) redirect("/");

  const { data: coupons, error } = await supabase
    .from("coupons")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching coupons:", error);
  }

  return (
    <CouponsClient initialCoupons={coupons || []} />
  );
}
