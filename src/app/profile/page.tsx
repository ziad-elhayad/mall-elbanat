import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SectionHead } from "@/components/ui/SectionHead";
import { ProfilePageClient } from "@/components/profile/ProfilePageClient";
import type { Address, Profile } from "@/lib/types/database";

export const metadata = {
  title: "حسابي — مول البنات",
  description: "إدارة ملفك الشخصي وطلباتك وعناوينك",
};

export type ProfileOrder = {
  id: string;
  order_number: string;
  status: string;
  total: number;
  item_count: number;
  ordered_at: string | null;
};

export default async function ProfilePage() {
  const supabase = await createClient();

  if (!supabase) {
    redirect("/login");
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user || user.is_anonymous) {
    redirect("/login?next=/profile");
  }

  const [{ data: profile }, { data: addresses }, { data: orders }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase
      .from("addresses")
      .select("*")
      .eq("user_id", user.id)
      .order("is_default", { ascending: false }),
    supabase
      .from("orders")
      .select("id, order_number, status, total, item_count, ordered_at")
      .eq("user_id", user.id)
      .order("ordered_at", { ascending: false })
      .limit(20),
  ]);

  const safeProfile: Profile = profile ?? {
    id: user.id,
    full_name: (user.user_metadata?.full_name as string | undefined) ?? null,
    email: user.email ?? null,
    avatar_initial:
      ((user.user_metadata?.full_name as string | undefined)?.charAt(0)?.toUpperCase() ??
        user.email?.charAt(0)?.toUpperCase()) ||
      "م",
    avatar_url: null,
    is_blocked: false,
    created_at: user.created_at,
    updated_at: null,
  };

  const firstName = safeProfile.full_name?.split(" ")[0] ?? "عزيزتي";

  return (
    <div className="wrap section page-transition-wrapper">
      <SectionHead eyebrow="حسابي" title={`مرحبًا ${firstName}`} />
      <ProfilePageClient
        profile={safeProfile}
        authEmail={user.email ?? ""}
        addresses={(addresses as Address[]) ?? []}
        orders={(orders as ProfileOrder[]) ?? []}
      />
    </div>
  );
}
