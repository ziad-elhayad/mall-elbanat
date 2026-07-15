"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const fullName = formData.get("full_name") as string;

    startTransition(async () => {
      const supabase = createClient();
      if (!supabase) {
        setError("خدمة المصادقة غير متوفرة حالياً");
        return;
      }

      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      });

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      router.refresh();
      router.push("/");
    });
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div style={{ fontSize: 40, marginBottom: 12 }}>🛍️</div>
          <h2>إنشاء حساب</h2>
          <p>انضمي إلى مول البنات</p>
        </div>

        {error && (
          <div className="admin-toast error" style={{ position: "relative", marginBottom: "1rem", transform: "none", width: "100%", borderRadius: "var(--radius-md)" }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="18" height="18">
              <circle cx="12" cy="12" r="10" /><path d="M15 9l-6 6M9 9l6 6" />
            </svg>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="admin-form">
          <div className="admin-field">
            <label className="admin-label">الاسم الكامل</label>
            <input
              type="text"
              name="full_name"
              className="admin-input"
              required
              placeholder="الاسم الكامل"
            />
          </div>
          <div className="admin-field">
            <label className="admin-label">البريد الإلكتروني</label>
            <input
              type="email"
              name="email"
              className="admin-input"
              required
              placeholder="example@email.com"
              dir="ltr"
              autoComplete="email"
            />
          </div>
          <div className="admin-field">
            <label className="admin-label">كلمة المرور</label>
            <input
              type="password"
              name="password"
              className="admin-input"
              required
              placeholder="••••••••"
              dir="ltr"
              autoComplete="new-password"
              minLength={6}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={isPending}
            style={{ marginTop: "1.5rem" }}
          >
            {isPending ? "جاري التسجيل..." : "إنشاء حساب"}
          </button>
        </form>

        <div className="auth-footer">
          <p>لديكِ حساب بالفعل؟ <Link href="/login" className="auth-link">سجلي دخول</Link></p>
        </div>
      </div>
    </div>
  );
}
