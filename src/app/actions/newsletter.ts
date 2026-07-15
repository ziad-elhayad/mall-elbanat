"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function subscribeNewsletter(formData: FormData) {
  const email = formData.get("email") as string;

  if (!email || !email.includes("@")) {
    return { success: false, message: "يرجى إدخال بريد إلكتروني صالح" };
  }

  const supabase = await createClient();

  if (!supabase) {
    return {
      success: false,
      message: "خدمة النشرة غير متاحة. أضيفي بيانات Supabase في .env.local",
    };
  }

  const { error } = await supabase
    .from("newsletter_subscriptions")
    .insert({ email });

  if (error) {
    if (error.code === "23505") {
      return { success: true, message: "أنتِ مشتركة بالفعل في نشرتنا ✨" };
    }
    return { success: false, message: "حدث خطأ، يرجى المحاولة لاحقًا" };
  }

  return {
    success: true,
    message: "تم الاشتراك بنجاح، أهلًا بكِ في عائلة مول البنات ✨",
  };
}

export async function confirmOrder(formData: FormData) {
  const fullName = formData.get("full_name") as string;
  const phone = formData.get("phone") as string;

  if (!fullName || !phone) {
    return { success: false, message: "يرجى إكمال بيانات الشحن" };
  }

  revalidatePath("/profile");
  return {
    success: true,
    message: "تم تأكيد طلبك بنجاح 🌸 سيتم التواصل معك قريبًا.",
  };
}
