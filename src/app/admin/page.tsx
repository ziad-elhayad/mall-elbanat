import { redirect } from "next/navigation";

export default function AdminDashboardPage() {
  // Redirect to products by default as requested.
  // There is no standalone dashboard page anymore.
  redirect("/admin/products");
}
