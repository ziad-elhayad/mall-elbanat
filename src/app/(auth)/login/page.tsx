"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, useTransition } from "react";
import { createClient } from "@/lib/supabase/client";

function safeNextPath(next: string | null): string {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return "/";
  return next;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    startTransition(async () => {
      const supabase = createClient();
      if (!supabase) {
        setError("خدمة المصادقة غير متوفرة حالياً");
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        setError("بيانات الدخول غير صحيحة");
        return;
      }

      router.refresh();
      router.push(safeNextPath(searchParams.get("next")));
    });
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div style={{ fontSize: 40, marginBottom: 12 }}>🛍️</div>
          <h2>تسجيل الدخول</h2>
          <p>مرحباً بعودتك إلى مول البنات</p>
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
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={isPending}
            style={{ marginTop: "1.5rem" }}
          >
            {isPending ? "جاري الدخول..." : "تسجيل الدخول"}
          </button>
        </form>

        <div className="auth-footer">
          <p>ليس لديكِ حساب؟ <Link href="/signup" className="auth-link">سجلي الآن</Link></p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="auth-page">
          <div className="auth-card">
            <div className="auth-header">
              <h2>تسجيل الدخول</h2>
              <p>جارٍ التحميل...</p>
            </div>
          </div>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
