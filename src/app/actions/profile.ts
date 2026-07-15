"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

type ActionResult = { success: boolean; message: string };

async function getAuthClient() {
  const supabase = await createClient();
  if (!supabase) throw new Error("Supabase غير مهيأ");

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) throw new Error("يجب تسجيل الدخول أولًا");

  return { supabase, user };
}

function revalidateProfilePaths() {
  revalidatePath("/profile");
  revalidatePath("/admin/profile");
}

// ── Action: Update profile info (name + email) ────────────────────────────────

export async function updateProfileInfo(formData: FormData): Promise<ActionResult> {
  try {
    const { supabase, user } = await getAuthClient();

    const full_name = (formData.get("full_name") as string)?.trim();
    const email = (formData.get("email") as string)?.trim().toLowerCase();

    if (!full_name) return { success: false, message: "الاسم الكامل مطلوب" };
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return { success: false, message: "البريد الإلكتروني غير صالح" };

    if (email !== user.email) {
      const { error: authError } = await supabase.auth.updateUser({ email });
      if (authError) return { success: false, message: `خطأ في تحديث البريد: ${authError.message}` };
    }

    const avatar_initial = full_name.charAt(0).toUpperCase();
    const { error: profileError } = await supabase
      .from("profiles")
      .update({ full_name, email, avatar_initial })
      .eq("id", user.id);

    if (profileError)
      return { success: false, message: `خطأ في تحديث البيانات: ${profileError.message}` };

    revalidateProfilePaths();
    return { success: true, message: "تم تحديث البيانات بنجاح ✓" };
  } catch (err) {
    return { success: false, message: (err as Error).message };
  }
}

// ── Action: Change password ───────────────────────────────────────────────────

export async function changePassword(formData: FormData): Promise<ActionResult> {
  try {
    const { supabase } = await getAuthClient();

    const newPassword = (formData.get("new_password") as string)?.trim();
    const confirmPassword = (formData.get("confirm_password") as string)?.trim();

    if (!newPassword || newPassword.length < 8)
      return { success: false, message: "كلمة المرور يجب أن تكون 8 أحرف على الأقل" };
    if (newPassword !== confirmPassword)
      return { success: false, message: "كلمتا المرور غير متطابقتين" };

    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error)
      return { success: false, message: `خطأ في تغيير كلمة المرور: ${error.message}` };

    return { success: true, message: "تم تغيير كلمة المرور بنجاح ✓" };
  } catch (err) {
    return { success: false, message: (err as Error).message };
  }
}

// ── Action: Update avatar URL ─────────────────────────────────────────────────

export async function updateAvatarUrl(avatarUrl: string): Promise<ActionResult> {
  try {
    const { supabase, user } = await getAuthClient();

    const { error } = await supabase
      .from("profiles")
      .update({ avatar_url: avatarUrl })
      .eq("id", user.id);

    if (error)
      return { success: false, message: `خطأ في تحديث الصورة: ${error.message}` };

    revalidateProfilePaths();
    return { success: true, message: "تم تحديث صورة الملف الشخصي بنجاح ✓" };
  } catch (err) {
    return { success: false, message: (err as Error).message };
  }
}

// ── Address helpers ───────────────────────────────────────────────────────────

function parseAddressForm(formData: FormData) {
  return {
    label: (formData.get("label") as string)?.trim() ?? "",
    full_name: (formData.get("full_name") as string)?.trim() ?? "",
    phone: (formData.get("phone") as string)?.trim() ?? "",
    address_line: (formData.get("address_line") as string)?.trim() ?? "",
    city: (formData.get("city") as string)?.trim() ?? "",
    governorate: (formData.get("governorate") as string)?.trim() ?? "",
    is_default: formData.get("is_default") === "true" || formData.get("is_default") === "on",
  };
}

function validateAddress(data: ReturnType<typeof parseAddressForm>): string | null {
  if (!data.label) return "تسمية العنوان مطلوبة";
  if (!data.full_name) return "الاسم الكامل مطلوب";
  if (!data.phone || data.phone.length < 8) return "رقم الهاتف غير صالح";
  if (!data.governorate) return "المحافظة مطلوبة";
  if (!data.city) return "المدينة مطلوبة";
  if (!data.address_line) return "العنوان التفصيلي مطلوب";
  return null;
}

export async function createAddress(formData: FormData): Promise<ActionResult> {
  try {
    const { supabase, user } = await getAuthClient();
    const data = parseAddressForm(formData);
    const validationError = validateAddress(data);
    if (validationError) return { success: false, message: validationError };

    if (data.is_default) {
      await supabase
        .from("addresses")
        .update({ is_default: false })
        .eq("user_id", user.id);
    }

    const { error } = await supabase.from("addresses").insert({
      user_id: user.id,
      ...data,
    });

    if (error) return { success: false, message: `فشل إضافة العنوان: ${error.message}` };

    revalidatePath("/profile");
    return { success: true, message: "تم إضافة العنوان بنجاح ✓" };
  } catch (err) {
    return { success: false, message: (err as Error).message };
  }
}

export async function updateAddress(formData: FormData): Promise<ActionResult> {
  try {
    const { supabase, user } = await getAuthClient();
    const id = (formData.get("id") as string)?.trim();
    if (!id) return { success: false, message: "معرف العنوان مطلوب" };

    const data = parseAddressForm(formData);
    const validationError = validateAddress(data);
    if (validationError) return { success: false, message: validationError };

    if (data.is_default) {
      await supabase
        .from("addresses")
        .update({ is_default: false })
        .eq("user_id", user.id);
    }

    const { error } = await supabase
      .from("addresses")
      .update(data)
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) return { success: false, message: `فشل تحديث العنوان: ${error.message}` };

    revalidatePath("/profile");
    return { success: true, message: "تم تحديث العنوان بنجاح ✓" };
  } catch (err) {
    return { success: false, message: (err as Error).message };
  }
}

export async function deleteAddress(addressId: string): Promise<ActionResult> {
  try {
    const { supabase, user } = await getAuthClient();
    if (!addressId) return { success: false, message: "معرف العنوان مطلوب" };

    const { error } = await supabase
      .from("addresses")
      .delete()
      .eq("id", addressId)
      .eq("user_id", user.id);

    if (error) return { success: false, message: `فشل حذف العنوان: ${error.message}` };

    revalidatePath("/profile");
    return { success: true, message: "تم حذف العنوان ✓" };
  } catch (err) {
    return { success: false, message: (err as Error).message };
  }
}

export async function setDefaultAddress(addressId: string): Promise<ActionResult> {
  try {
    const { supabase, user } = await getAuthClient();
    if (!addressId) return { success: false, message: "معرف العنوان مطلوب" };

    await supabase
      .from("addresses")
      .update({ is_default: false })
      .eq("user_id", user.id);

    const { error } = await supabase
      .from("addresses")
      .update({ is_default: true })
      .eq("id", addressId)
      .eq("user_id", user.id);

    if (error) return { success: false, message: `فشل تعيين العنوان الافتراضي: ${error.message}` };

    revalidatePath("/profile");
    return { success: true, message: "تم تعيين العنوان الافتراضي ✓" };
  } catch (err) {
    return { success: false, message: (err as Error).message };
  }
}
