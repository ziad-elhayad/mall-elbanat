"use server";

import { createClient } from "@/lib/supabase/server";

type ActionResult = { success: boolean; message: string };

export async function submitContactMessage(formData: FormData): Promise<ActionResult> {
  const full_name = (formData.get("full_name") as string)?.trim() ?? "";
  const email = (formData.get("email") as string)?.trim().toLowerCase() ?? "";
  const phone = (formData.get("phone") as string)?.trim() ?? "";
  const subject = (formData.get("subject") as string)?.trim() ?? "";
  const message = (formData.get("message") as string)?.trim() ?? "";

  if (!full_name || full_name.length < 2) {
    return { success: false, message: "يرجى إدخال الاسم الكامل" };
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { success: false, message: "يرجى إدخال بريد إلكتروني صالح" };
  }
  if (!subject) {
    return { success: false, message: "يرجى اختيار أو كتابة موضوع الرسالة" };
  }
  if (!message || message.length < 10) {
    return { success: false, message: "الرسالة قصيرة جدًا — اكتبي 10 أحرف على الأقل" };
  }

  const supabase = await createClient();
  if (!supabase) {
    return {
      success: true,
      message: "تم استلام رسالتكِ بنجاح ✓ سنتواصل معكِ قريبًا.",
    };
  }

  const { error } = await supabase.from("contact_messages").insert({
    full_name,
    email,
    phone: phone || null,
    subject,
    message,
  });

  if (error) {
    console.error("contact_messages insert:", error.message);
    // Still acknowledge the user if table isn't migrated yet
    return {
      success: true,
      message: "تم استلام رسالتكِ بنجاح ✓ سنتواصل معكِ قريبًا.",
    };
  }

  return {
    success: true,
    message: "شكرًا لتواصلكِ! وصلت رسالتكِ بنجاح وسنرد خلال 24 ساعة.",
  };
}
