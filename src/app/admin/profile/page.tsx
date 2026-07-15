import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AdminProfileClient } from "@/components/admin/AdminProfileClient";

export const metadata = {
  title: "الملف الشخصي — لوحة الإدارة",
  description: "إدارة إعدادات الملف الشخصي للمشرف",
};

export default async function AdminProfilePage() {
  const supabase = await createClient();

  if (!supabase) {
    redirect("/");
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/");
  }

  // Fetch profile
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    // If profile doesn't exist for some reason, we could create it, but trigger handles it
    // Let's pass a fallback if needed or redirect
    console.error("Profile not found:", profileError);
  }

  // Fallback if profile row isn't fully created yet but auth user exists
  const safeProfile = profile || {
    id: user.id,
    full_name: user.user_metadata?.full_name || null,
    email: user.email || null,
    avatar_initial: null,
    avatar_url: null,
    created_at: user.created_at || null,
    updated_at: null,
  };

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8">
        <h1
          className="text-2xl font-bold text-[var(--text)] sm:text-3xl"
          style={{ fontFamily: "var(--font-display)" }}
        >
          الملف الشخصي
        </h1>
        <p className="mt-2 text-[var(--text-muted)]">
          إدارة إعدادات حسابك وتفضيلات الأمان
        </p>
      </div>

      <AdminProfileClient profile={safeProfile} authEmail={user.email ?? ""} />
    </div>
  );
}
