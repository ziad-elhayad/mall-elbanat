import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AdminLayoutClient } from "@/components/admin/AdminLayout";

export const metadata = {
  title: "لوحة الإدارة — مول البنات",
  description: "إدارة المنتجات والمحتوى",
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  if (!supabase) {
    redirect("/");
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/");
  }

  const role =
    (user.user_metadata?.role as string | undefined) ??
    (user.app_metadata?.role as string | undefined);

  if (role !== "admin") {
    redirect("/");
  }

  return (
    <AdminLayoutClient userEmail={user.email ?? ""}>
      {children}
    </AdminLayoutClient>
  );
}
