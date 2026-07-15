"use client";

import { useRef, useState, useTransition } from "react";
import { createClient } from "@/lib/supabase/client";
import { updateProfileInfo, changePassword, updateAvatarUrl } from "@/app/actions/profile";

interface AdminProfile {
  id: string;
  full_name: string | null;
  email: string | null;
  avatar_initial: string | null;
  avatar_url: string | null;
  created_at: string | null;
  updated_at: string | null;
}

interface AdminProfileClientProps {
  profile: AdminProfile;
  authEmail: string;
}

type NotificationType = "success" | "error" | "idle";

interface Notification {
  type: NotificationType;
  message: string;
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "—";
  return new Intl.DateTimeFormat("ar-EG", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(dateStr));
}

function Toast({ notification, onClose }: { notification: Notification; onClose: () => void }) {
  if (notification.type === "idle") return null;
  const isSuccess = notification.type === "success";
  return (
    <div
      className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-xl px-5 py-4 text-sm font-semibold shadow-lg transition-all duration-300 ${
        isSuccess
          ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
          : "bg-red-50 text-red-800 border border-red-200"
      }`}
      style={{ minWidth: 260, fontFamily: "var(--font-body)" }}
      dir="rtl"
    >
      <span className={`text-xl ${isSuccess ? "text-emerald-500" : "text-red-500"}`}>
        {isSuccess ? "✓" : "✕"}
      </span>
      <span>{notification.message}</span>
      <button
        onClick={onClose}
        className="mr-auto text-inherit opacity-60 hover:opacity-100 transition-opacity"
        aria-label="إغلاق"
      >
        ✕
      </button>
    </div>
  );
}

function SectionCard({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)]"
      dir="rtl"
    >
      <div className="mb-6 flex items-center gap-3 border-b border-[var(--border)] pb-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--pink-tint)] text-[var(--pink-deep)]">
          {icon}
        </div>
        <h2
          className="text-base font-bold text-[var(--text)]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {title}
        </h2>
      </div>
      {children}
    </div>
  );
}

function FormField({
  label,
  id,
  error,
  children,
}: {
  label: string;
  id: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-[var(--text)]">
        {label}
      </label>
      {children}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

const inputClass =
  "w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--text)] outline-none transition-all focus:border-[var(--pink-deep)] focus:ring-2 focus:ring-[var(--pink-tint)] placeholder:text-[var(--text-muted)] disabled:opacity-50 disabled:cursor-not-allowed";

// ── Avatar Upload Section ──────────────────────────────────────────────────────

function AvatarSection({
  profile,
  onUpdate,
}: {
  profile: AdminProfile;
  onUpdate: (notification: Notification) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(profile.avatar_url);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate
    if (!file.type.startsWith("image/")) {
      onUpdate({ type: "error", message: "يرجى اختيار صورة صالحة" });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      onUpdate({ type: "error", message: "حجم الصورة يجب ألا يتجاوز 5 ميجابايت" });
      return;
    }

    // Show local preview immediately
    const localUrl = URL.createObjectURL(file);
    setPreviewUrl(localUrl);
    setUploading(true);

    try {
      const supabase = createClient();
      if (!supabase) throw new Error("Supabase غير مهيأ");

      // Upload to avatars bucket
      const ext = file.name.split(".").pop() ?? "jpg";
      const path = `${profile.id}/avatar-${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(path, file, { upsert: true, contentType: file.type });

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from("avatars").getPublicUrl(path);

      // Save to profile
      const result = await updateAvatarUrl(publicUrl);
      if (result.success) {
        setPreviewUrl(publicUrl);
        onUpdate({ type: "success", message: result.message });
      } else {
        setPreviewUrl(profile.avatar_url);
        onUpdate({ type: "error", message: result.message });
      }
    } catch (err) {
      setPreviewUrl(profile.avatar_url);
      onUpdate({ type: "error", message: (err as Error).message });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  const initials = profile.avatar_initial ?? profile.full_name?.charAt(0)?.toUpperCase() ?? "A";

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Avatar Circle */}
      <div className="relative">
        <div
          className="relative h-28 w-28 overflow-hidden rounded-full border-4 border-[var(--pink-tint-2)] shadow-lg"
          style={{ background: "linear-gradient(135deg, var(--pink-tint-2), var(--pink-tint))" }}
        >
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt="صورة الملف الشخصي"
              className="h-full w-full object-cover"
            />
          ) : (
            <span
              className="flex h-full w-full items-center justify-center text-4xl font-bold text-[var(--pink-deep)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {initials}
            </span>
          )}

          {/* Loading overlay */}
          {uploading && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-white border-t-transparent" />
            </div>
          )}
        </div>

        {/* Upload button overlay */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="absolute bottom-0 left-0 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[var(--pink-deep)] text-white shadow-md transition-transform hover:scale-110 disabled:opacity-50"
          title="تغيير الصورة"
        >
          {uploading ? (
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="h-4 w-4">
              <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
          )}
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      <div className="text-center">
        <p className="text-xs text-[var(--text-muted)]">PNG, JPG, WebP — بحد أقصى 5 ميجابايت</p>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="mt-2 text-sm font-semibold text-[var(--pink-deep)] hover:underline disabled:opacity-50"
        >
          {uploading ? "جارٍ الرفع..." : "تغيير صورة الملف الشخصي"}
        </button>
      </div>
    </div>
  );
}

// ── Info Form ─────────────────────────────────────────────────────────────────

function InfoForm({
  profile,
  authEmail,
  onUpdate,
}: {
  profile: AdminProfile;
  authEmail: string;
  onUpdate: (notification: Notification) => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [fullName, setFullName] = useState(profile.full_name ?? "");
  const [email, setEmail] = useState(profile.email ?? authEmail);
  const [errors, setErrors] = useState<{ full_name?: string; email?: string }>({});

  function validate(): boolean {
    const errs: typeof errors = {};
    if (!fullName.trim()) errs.full_name = "الاسم الكامل مطلوب";
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      errs.email = "البريد الإلكتروني غير صالح";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!validate()) return;

    const fd = new FormData();
    fd.append("full_name", fullName.trim());
    fd.append("email", email.trim().toLowerCase());

    startTransition(async () => {
      const result = await updateProfileInfo(fd);
      onUpdate({ type: result.success ? "success" : "error", message: result.message });
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <FormField label="الاسم الكامل" id="full_name" error={errors.full_name}>
        <input
          id="full_name"
          name="full_name"
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="أدخل اسمك الكامل"
          className={inputClass}
          disabled={isPending}
          dir="rtl"
        />
      </FormField>

      <FormField label="البريد الإلكتروني" id="email" error={errors.email}>
        <input
          id="email"
          name="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="example@domain.com"
          className={inputClass}
          disabled={isPending}
          dir="ltr"
        />
      </FormField>

      <div className="flex justify-start pt-1">
        <button
          type="submit"
          disabled={isPending}
          className="flex items-center gap-2 rounded-xl bg-[var(--pink-deep)] px-6 py-3 text-sm font-bold text-white shadow transition-all hover:bg-[var(--pink)] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? (
            <>
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              جارٍ الحفظ...
            </>
          ) : (
            <>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" />
                <polyline points="17 21 17 13 7 13 7 21" />
                <polyline points="7 3 7 8 15 8" />
              </svg>
              حفظ التغييرات
            </>
          )}
        </button>
      </div>
    </form>
  );
}

// ── Password Form ──────────────────────────────────────────────────────────────

function PasswordForm({ onUpdate }: { onUpdate: (notification: Notification) => void }) {
  const [isPending, startTransition] = useTransition();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState<{ new_password?: string; confirm_password?: string }>({});

  function validate(): boolean {
    const errs: typeof errors = {};
    if (!newPassword || newPassword.length < 8)
      errs.new_password = "كلمة المرور يجب أن تكون 8 أحرف على الأقل";
    if (newPassword !== confirmPassword)
      errs.confirm_password = "كلمتا المرور غير متطابقتين";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!validate()) return;

    const fd = new FormData();
    fd.append("new_password", newPassword);
    fd.append("confirm_password", confirmPassword);

    startTransition(async () => {
      const result = await changePassword(fd);
      onUpdate({ type: result.success ? "success" : "error", message: result.message });
      if (result.success) {
        setNewPassword("");
        setConfirmPassword("");
        setErrors({});
      }
    });
  }

  function PasswordInput({
    id,
    value,
    onChange,
    show,
    onToggle,
    placeholder,
    disabled,
    error,
    label,
  }: {
    id: string;
    value: string;
    onChange: (v: string) => void;
    show: boolean;
    onToggle: () => void;
    placeholder: string;
    disabled: boolean;
    error?: string;
    label: string;
  }) {
    return (
      <FormField label={label} id={id} error={error}>
        <div className="relative">
          <input
            id={id}
            type={show ? "text" : "password"}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className={`${inputClass} pl-12`}
            disabled={disabled}
            dir="ltr"
          />
          <button
            type="button"
            onClick={onToggle}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
            tabIndex={-1}
          >
            {show ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94" />
                <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>
      </FormField>
    );
  }

  // Strength indicator
  const strength =
    newPassword.length === 0
      ? 0
      : newPassword.length < 8
      ? 1
      : newPassword.length < 12
      ? 2
      : 3;
  const strengthColors = ["bg-gray-200", "bg-red-400", "bg-yellow-400", "bg-emerald-400"];
  const strengthLabels = ["", "ضعيفة", "متوسطة", "قوية"];

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <PasswordInput
        id="new_password"
        label="كلمة المرور الجديدة"
        value={newPassword}
        onChange={setNewPassword}
        show={showNew}
        onToggle={() => setShowNew(!showNew)}
        placeholder="••••••••"
        disabled={isPending}
        error={errors.new_password}
      />

      {/* Password strength bar */}
      {newPassword.length > 0 && (
        <div className="flex items-center gap-3 -mt-2">
          <div className="flex h-1.5 flex-1 gap-1 overflow-hidden rounded-full">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className={`h-full flex-1 rounded-full transition-all duration-300 ${
                  strength >= i ? strengthColors[strength] : "bg-gray-200"
                }`}
              />
            ))}
          </div>
          <span className="text-xs text-[var(--text-muted)]">{strengthLabels[strength]}</span>
        </div>
      )}

      <PasswordInput
        id="confirm_password"
        label="تأكيد كلمة المرور"
        value={confirmPassword}
        onChange={setConfirmPassword}
        show={showConfirm}
        onToggle={() => setShowConfirm(!showConfirm)}
        placeholder="••••••••"
        disabled={isPending}
        error={errors.confirm_password}
      />

      <div className="flex justify-start pt-1">
        <button
          type="submit"
          disabled={isPending}
          className="flex items-center gap-2 rounded-xl bg-[var(--ink)] px-6 py-3 text-sm font-bold text-white shadow transition-all hover:opacity-90 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? (
            <>
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              جارٍ التغيير...
            </>
          ) : (
            <>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0110 0v4" />
              </svg>
              تغيير كلمة المرور
            </>
          )}
        </button>
      </div>
    </form>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

export function AdminProfileClient({ profile, authEmail }: AdminProfileClientProps) {
  const [notification, setNotification] = useState<Notification>({ type: "idle", message: "" });

  function showNotification(n: Notification) {
    setNotification(n);
    // Auto-dismiss after 5 seconds
    setTimeout(() => setNotification({ type: "idle", message: "" }), 5000);
  }

  return (
    <div className="space-y-6" dir="rtl" style={{ fontFamily: "var(--font-body)" }}>

      {/* Toast notification */}
      <Toast notification={notification} onClose={() => setNotification({ type: "idle", message: "" })} />

      {/* Profile header card */}
      <div className="flex flex-col items-center gap-6 rounded-2xl border border-[var(--border)] bg-gradient-to-br from-[var(--pink-tint)] to-[var(--surface)] p-8 shadow-[var(--shadow-card)] sm:flex-row sm:items-start">
        <AvatarSection profile={profile} onUpdate={showNotification} />

        <div className="flex flex-col gap-2 text-center sm:text-right">
          <div className="flex items-center justify-center gap-2 sm:justify-start">
            <h1
              className="text-2xl font-bold text-[var(--text)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {profile.full_name ?? "المشرف"}
            </h1>
            <span className="rounded-full bg-[var(--pink-deep)] px-3 py-1 text-xs font-bold text-white">
              مشرف
            </span>
          </div>
          <p className="text-sm text-[var(--text-muted)]">{profile.email ?? authEmail}</p>

          <div className="mt-3 flex flex-wrap justify-center gap-4 sm:justify-start">
            <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5 text-[var(--pink-deep)]">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <span>انضم في {formatDate(profile.created_at)}</span>
            </div>
            {profile.updated_at && (
              <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5 text-[var(--pink-deep)]">
                  <polyline points="23 4 23 10 17 10" />
                  <path d="M20.49 15a9 9 0 11-2.12-9.36L23 10" />
                </svg>
                <span>آخر تحديث: {formatDate(profile.updated_at)}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Two-column grid for forms */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

        {/* Personal Info */}
        <SectionCard
          title="المعلومات الشخصية"
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
              <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          }
        >
          <InfoForm profile={profile} authEmail={authEmail} onUpdate={showNotification} />
        </SectionCard>

        {/* Password */}
        <SectionCard
          title="تغيير كلمة المرور"
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0110 0v4" />
            </svg>
          }
        >
          <PasswordForm onUpdate={showNotification} />
        </SectionCard>
      </div>

      {/* Account meta info */}
      <SectionCard
        title="معلومات الحساب"
        icon={
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[
            { label: "معرّف المستخدم", value: profile.id, mono: true },
            { label: "الدور الوظيفي", value: "مشرف (Admin)", mono: false },
            { label: "تاريخ الإنشاء", value: formatDate(profile.created_at), mono: false },
            { label: "آخر تحديث", value: formatDate(profile.updated_at), mono: false },
          ].map(({ label, value, mono }) => (
            <div
              key={label}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4"
            >
              <p className="mb-1 text-xs font-semibold text-[var(--text-muted)]">{label}</p>
              <p
                className={`text-sm font-medium text-[var(--text)] break-all ${mono ? "font-mono text-xs" : ""}`}
              >
                {value}
              </p>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
