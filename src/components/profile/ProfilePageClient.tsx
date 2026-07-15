"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useTheme } from "@/components/providers/ThemeProvider";
import { formatPrice } from "@/lib/utils/format";
import type { Address, Profile } from "@/lib/types/database";
import type { ProfileOrder } from "@/app/profile/page";
import {
  updateProfileInfo,
  changePassword,
  updateAvatarUrl,
  createAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} from "@/app/actions/profile";

type Tab = "orders" | "addresses" | "settings";

const GOVERNORATES = [
  "الإسكندرية",
  "القاهرة",
  "الجيزة",
  "الدقهلية",
  "الشرقية",
  "المنوفية",
  "القليوبية",
  "الغربية",
  "البحيرة",
  "أسوان",
  "أسيوط",
  "بني سويف",
  "الفيوم",
  "الإسماعيلية",
  "الأقصر",
  "مطروح",
  "المنيا",
  "الوادي الجديد",
  "شمال سيناء",
  "بورسعيد",
  "البحر الأحمر",
  "سوهاج",
  "جنوب سيناء",
  "السويس",
];

const GRADIENTS = ["grad-1", "grad-4", "grad-5", "grad-2", "grad-3", "grad-6"];

function statusPillClass(status: string): string {
  const s = status.toLowerCase();
  if (s === "delivered" || s === "تم التوصيل") return "delivered";
  if (s === "shipped" || s === "shipping" || s === "في الطريق") return "shipping";
  return "processing";
}

function statusLabel(status: string): string {
  const map: Record<string, string> = {
    Pending: "قيد الانتظار",
    Confirmed: "تم التأكيد",
    Processing: "قيد التجهيز",
    processing: "قيد التجهيز",
    Shipped: "في الطريق",
    shipping: "في الطريق",
    Delivered: "تم التوصيل",
    delivered: "تم التوصيل",
    Cancelled: "ملغي",
  };
  return map[status] ?? status;
}

function formatOrderDate(orderedAt: string | null): string {
  if (!orderedAt) return "—";
  return new Intl.DateTimeFormat("ar-EG", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(orderedAt));
}

function itemCountLabel(count: number): string {
  if (count === 1) return "منتج واحد";
  if (count === 2) return "منتجان";
  if (count >= 3 && count <= 10) return `${count} منتجات`;
  return `${count} منتجًا`;
}

type ToastState = { type: "success" | "error" | "idle"; message: string };

function Toast({
  notification,
  onClose,
}: {
  notification: ToastState;
  onClose: () => void;
}) {
  if (notification.type === "idle") return null;
  const ok = notification.type === "success";
  return (
    <div
      className="fixed bottom-6 left-6 z-50 flex items-center gap-3 rounded-xl px-5 py-4 text-sm font-semibold shadow-lg"
      style={{
        minWidth: 260,
        background: ok ? "#ecfdf5" : "#fef2f2",
        color: ok ? "#065f46" : "#991b1b",
        border: `1px solid ${ok ? "#a7f3d0" : "#fecaca"}`,
      }}
      dir="rtl"
    >
      <span>{ok ? "✓" : "✕"}</span>
      <span>{notification.message}</span>
      <button type="button" onClick={onClose} className="mr-auto opacity-60 hover:opacity-100" aria-label="إغلاق">
        ✕
      </button>
    </div>
  );
}

const emptyAddressForm = {
  id: "",
  label: "",
  full_name: "",
  phone: "",
  address_line: "",
  city: "",
  governorate: "",
  is_default: false,
};

export function ProfilePageClient({
  profile,
  authEmail,
  addresses: initialAddresses,
  orders,
}: {
  profile: Profile;
  authEmail: string;
  addresses: Address[];
  orders: ProfileOrder[];
}) {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [tab, setTab] = useState<Tab>("orders");
  const [toast, setToast] = useState<ToastState>({ type: "idle", message: "" });
  const [promoOn, setPromoOn] = useState(true);
  const [displayName, setDisplayName] = useState(profile.full_name ?? "");
  const [displayEmail, setDisplayEmail] = useState(profile.email ?? authEmail);
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url);
  const [addresses, setAddresses] = useState(initialAddresses);

  useEffect(() => {
    setAddresses(initialAddresses);
  }, [initialAddresses]);

  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState(emptyAddressForm);
  const [isPending, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  function notify(type: "success" | "error", message: string) {
    setToast({ type, message });
    setTimeout(() => setToast({ type: "idle", message: "" }), 4000);
  }

  const initial =
    profile.avatar_initial ??
    profile.full_name?.charAt(0)?.toUpperCase() ??
    displayEmail.charAt(0)?.toUpperCase() ??
    "م";

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      notify("error", "يرجى اختيار صورة صالحة");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      notify("error", "حجم الصورة يجب ألا يتجاوز 5 ميجابايت");
      return;
    }

    const localUrl = URL.createObjectURL(file);
    setAvatarUrl(localUrl);
    setUploading(true);

    try {
      const supabase = createClient();
      if (!supabase) throw new Error("Supabase غير مهيأ");

      const ext = file.name.split(".").pop() ?? "jpg";
      const path = `${profile.id}/avatar-${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(path, file, { upsert: true, contentType: file.type });

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from("avatars").getPublicUrl(path);

      const result = await updateAvatarUrl(publicUrl);
      if (result.success) {
        setAvatarUrl(publicUrl);
        notify("success", result.message);
        router.refresh();
      } else {
        setAvatarUrl(profile.avatar_url);
        notify("error", result.message);
      }
    } catch (err) {
      setAvatarUrl(profile.avatar_url);
      notify("error", (err as Error).message);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function handleSaveProfile(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await updateProfileInfo(fd);
      notify(result.success ? "success" : "error", result.message);
      if (result.success) {
        setDisplayName(String(fd.get("full_name") ?? ""));
        setDisplayEmail(String(fd.get("email") ?? ""));
        router.refresh();
      }
    });
  }

  function handleChangePassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    startTransition(async () => {
      const result = await changePassword(fd);
      notify(result.success ? "success" : "error", result.message);
      if (result.success) form.reset();
    });
  }

  function openNewAddress() {
    setEditingAddress({
      ...emptyAddressForm,
      full_name: displayName || profile.full_name || "",
    });
    setShowAddressForm(true);
  }

  function openEditAddress(addr: Address) {
    setEditingAddress({
      id: addr.id,
      label: addr.label,
      full_name: addr.full_name,
      phone: addr.phone,
      address_line: addr.address_line,
      city: addr.city,
      governorate: addr.governorate,
      is_default: addr.is_default,
    });
    setShowAddressForm(true);
  }

  function handleSaveAddress(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (editingAddress.id) fd.set("id", editingAddress.id);
    fd.set("is_default", editingAddress.is_default ? "true" : "false");

    startTransition(async () => {
      const result = editingAddress.id
        ? await updateAddress(fd)
        : await createAddress(fd);
      notify(result.success ? "success" : "error", result.message);
      if (result.success) {
        setShowAddressForm(false);
        router.refresh();
      }
    });
  }

  function handleDeleteAddress(id: string) {
    if (!confirm("هل تريدين حذف هذا العنوان؟")) return;
    startTransition(async () => {
      const result = await deleteAddress(id);
      notify(result.success ? "success" : "error", result.message);
      if (result.success) {
        setAddresses((prev) => prev.filter((a) => a.id !== id));
        router.refresh();
      }
    });
  }

  function handleSetDefault(id: string) {
    startTransition(async () => {
      const result = await setDefaultAddress(id);
      notify(result.success ? "success" : "error", result.message);
      if (result.success) {
        setAddresses((prev) =>
          prev.map((a) => ({ ...a, is_default: a.id === id }))
        );
        router.refresh();
      }
    });
  }

  async function handleLogout() {
    const supabase = createClient();
    if (supabase) await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  const navItems: { id: Tab | "wishlist"; label: string; icon: React.ReactNode; href?: string }[] = [
    {
      id: "orders",
      label: "طلباتي",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M6 8h12l-1 12H7L6 8z" />
          <path d="M9 8V6a3 3 0 016 0v2" />
        </svg>
      ),
    },
    {
      id: "addresses",
      label: "العناوين",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 21s-7-6-7-11a7 7 0 1114 0c0 5-7 11-7 11z" />
          <circle cx="12" cy="10" r="2.5" />
        </svg>
      ),
    },
    {
      id: "wishlist",
      label: "المفضلة",
      href: "/wishlist",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12.1 20.5c-.2 0-.4-.1-.6-.2C7 17 3.5 13.7 3.5 9.9 3.5 7.2 5.6 5 8.3 5c1.5 0 2.9.7 3.8 1.9C13 5.7 14.4 5 15.9 5c2.7 0 4.8 2.2 4.8 4.9 0 3.8-3.5 7.1-8 10.4-.2.1-.4.2-.6.2z" />
        </svg>
      ),
    },
    {
      id: "settings",
      label: "الإعدادات",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.7 1.7 0 00.3 1.9l.1.1a2 2 0 11-2.9 2.9l-.1-.1a1.7 1.7 0 00-1.9-.3 1.7 1.7 0 00-1 1.6V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1-1.6 1.7 1.7 0 00-1.9.3l-.1.1a2 2 0 11-2.9-2.9l.1-.1a1.7 1.7 0 00.3-1.9 1.7 1.7 0 00-1.6-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.6-1 1.7 1.7 0 00-.3-1.9l-.1-.1a2 2 0 112.9-2.9l.1.1a1.7 1.7 0 001.9.3H9a1.7 1.7 0 001-1.6V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.6 1.7 1.7 0 001.9-.3l.1-.1a2 2 0 112.9 2.9l-.1.1a1.7 1.7 0 00-.3 1.9V9a1.7 1.7 0 001.6 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.6 1z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="profile-layout">
      <Toast notification={toast} onClose={() => setToast({ type: "idle", message: "" })} />

      <aside>
        <div className="profile-card">
          <div className="relative mx-auto mb-3.5" style={{ width: 76, height: 76 }}>
            <div className="profile-avatar" style={{ margin: 0, overflow: "hidden" }}>
              {avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={avatarUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                initial
              )}
            </div>
            <button
              type="button"
              className="absolute bottom-0 left-0 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-white"
              style={{ background: "var(--pink-deep)" }}
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              title="تغيير الصورة"
              aria-label="تغيير الصورة"
            >
              {uploading ? (
                <span className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="h-3.5 w-3.5">
                  <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
              )}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </div>
          <h4>{displayName || "حسابي"}</h4>
          <span>{displayEmail}</span>
        </div>

        <nav className="profile-nav" aria-label="قائمة الحساب">
          {navItems.map((item) =>
            item.href ? (
              <Link key={item.id} href={item.href} className="profile-nav-item">
                {item.icon}
                {item.label}
              </Link>
            ) : (
              <button
                key={item.id}
                type="button"
                className={`profile-nav-item${tab === item.id ? " active" : ""}`}
                onClick={() => setTab(item.id as Tab)}
                style={{ width: "100%", background: "none", border: "none", cursor: "pointer", textAlign: "right" }}
              >
                {item.icon}
                {item.label}
              </button>
            )
          )}
        </nav>
      </aside>

      <div>
        {tab === "orders" && (
          <div>
            {orders.length === 0 ? (
              <div className="empty-state" style={{ padding: "48px 20px" }}>
                <div className="icon-circle" style={{ background: "var(--pink-tint)", color: "var(--pink-deep)" }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M6 8h12l-1 12H7L6 8z" />
                    <path d="M9 8V6a3 3 0 016 0v2" />
                  </svg>
                </div>
                <h3>لا توجد طلبات بعد</h3>
                <p>ابدئي التسوق واكتشفي أحدث التشكيلات</p>
                <Link href="/shop" className="btn btn-primary">
                  تسوقي الآن
                </Link>
              </div>
            ) : (
              orders.map((order, i) => (
                <div key={order.id} className="order-card">
                  <div className={`order-thumb ph-block ${GRADIENTS[i % GRADIENTS.length]}`} />
                  <div className="order-info">
                    <b>طلب #{order.order_number}</b>
                    <span>
                      {itemCountLabel(order.item_count)} · {formatOrderDate(order.ordered_at)}
                    </span>
                  </div>
                  <span className={`status-pill ${statusPillClass(order.status)}`}>
                    {statusLabel(order.status)}
                  </span>
                  <span className="price-now">{formatPrice(Number(order.total))} ج.م</span>
                  <Link href={`/orders/${order.id}`} className="btn btn-ghost btn-sm">
                    تفاصيل
                  </Link>
                </div>
              ))
            )}
            {orders.length > 0 && (
              <div style={{ marginTop: 8 }}>
                <Link href="/orders" className="link-more">
                  عرض كل الطلبات
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                    <path d="M19 12H5M12 19l-7-7 7-7" />
                  </svg>
                </Link>
              </div>
            )}
          </div>
        )}

        {tab === "addresses" && (
          <div>
            {addresses.length === 0 && !showAddressForm && (
              <div className="empty-state" style={{ padding: "40px 20px" }}>
                <h3>لا توجد عناوين محفوظة</h3>
                <p>أضيفي عنوانًا لتسهيل عملية الشراء لاحقًا</p>
              </div>
            )}

            {addresses.map((addr) => (
              <div key={addr.id} className="addr-card">
                {addr.is_default && <span className="addr-default">افتراضي</span>}
                <b>{addr.label}</b>
                <p>
                  {addr.full_name} · {addr.phone}
                  <br />
                  {addr.address_line}، {addr.city}، {addr.governorate}
                </p>
                <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => openEditAddress(addr)}
                    disabled={isPending}
                  >
                    تعديل
                  </button>
                  {!addr.is_default && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => handleSetDefault(addr.id)}
                      disabled={isPending}
                    >
                      تعيين كافتراضي
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => handleDeleteAddress(addr.id)}
                    disabled={isPending}
                  >
                    حذف
                  </button>
                </div>
              </div>
            ))}

            {showAddressForm ? (
              <form
                onSubmit={handleSaveAddress}
                className="addr-card"
                style={{ display: "flex", flexDirection: "column", gap: 14 }}
              >
                <b>{editingAddress.id ? "تعديل العنوان" : "عنوان جديد"}</b>
                <div className="field">
                  <label>التسمية</label>
                  <input
                    name="label"
                    required
                    defaultValue={editingAddress.label}
                    placeholder="المنزل، العمل…"
                  />
                </div>
                <div className="form-grid">
                  <div className="field">
                    <label>الاسم الكامل</label>
                    <input name="full_name" required defaultValue={editingAddress.full_name} />
                  </div>
                  <div className="field">
                    <label>الهاتف</label>
                    <input name="phone" required defaultValue={editingAddress.phone} placeholder="01xxxxxxxxx" dir="ltr" />
                  </div>
                </div>
                <div className="form-grid">
                  <div className="field">
                    <label>المحافظة</label>
                    <select name="governorate" required defaultValue={editingAddress.governorate}>
                      <option value="">اختر المحافظة</option>
                      {GOVERNORATES.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label>المدينة</label>
                    <input name="city" required defaultValue={editingAddress.city} />
                  </div>
                </div>
                <div className="field">
                  <label>العنوان بالتفصيل</label>
                  <input name="address_line" required defaultValue={editingAddress.address_line} />
                </div>
                <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
                  <input
                    type="checkbox"
                    checked={editingAddress.is_default}
                    onChange={(e) =>
                      setEditingAddress((prev) => ({ ...prev, is_default: e.target.checked }))
                    }
                  />
                  تعيين كعنوان افتراضي
                </label>
                <div style={{ display: "flex", gap: 10 }}>
                  <button type="submit" className="btn btn-primary btn-sm" disabled={isPending}>
                    {isPending ? "جارٍ الحفظ..." : "حفظ"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setShowAddressForm(false)}
                  >
                    إلغاء
                  </button>
                </div>
              </form>
            ) : (
              <button type="button" className="btn btn-outline btn-sm" onClick={openNewAddress}>
                + إضافة عنوان جديد
              </button>
            )}
          </div>
        )}

        {tab === "settings" && (
          <div>
            <div className="settings-row">
              <div>
                <b>إشعارات العروض</b>
                <span>استلمي أحدث العروض والخصومات</span>
              </div>
              <button
                type="button"
                className={`switch${promoOn ? " on" : ""}`}
                onClick={() => setPromoOn((v) => !v)}
                aria-pressed={promoOn}
                aria-label="إشعارات العروض"
              />
            </div>

            <div className="settings-row">
              <div>
                <b>الوضع الليلي</b>
                <span>{theme === "dark" ? "مفعّل" : "غير مفعّل"}</span>
              </div>
              <button
                type="button"
                className={`switch${theme === "dark" ? " on" : ""}`}
                onClick={toggleTheme}
                aria-pressed={theme === "dark"}
                aria-label="الوضع الليلي"
              />
            </div>

            <div className="settings-row" style={{ alignItems: "flex-start", flexDirection: "column", gap: 16 }}>
              <div>
                <b>المعلومات الشخصية</b>
                <span>تحديث الاسم والبريد الإلكتروني</span>
              </div>
              <form onSubmit={handleSaveProfile} style={{ width: "100%", display: "flex", flexDirection: "column", gap: 12 }}>
                <div className="form-grid">
                  <div className="field">
                    <label htmlFor="full_name">الاسم الكامل</label>
                    <input
                      id="full_name"
                      name="full_name"
                      required
                      defaultValue={displayName}
                      disabled={isPending}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="email">البريد الإلكتروني</label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      defaultValue={displayEmail}
                      disabled={isPending}
                      dir="ltr"
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary btn-sm" disabled={isPending} style={{ alignSelf: "flex-start" }}>
                  {isPending ? "جارٍ الحفظ..." : "حفظ التغييرات"}
                </button>
              </form>
            </div>

            <div className="settings-row" style={{ alignItems: "flex-start", flexDirection: "column", gap: 16 }}>
              <div>
                <b>تغيير كلمة المرور</b>
                <span>كلمة مرور قوية مكونة من 8 أحرف على الأقل</span>
              </div>
              <form onSubmit={handleChangePassword} style={{ width: "100%", display: "flex", flexDirection: "column", gap: 12 }}>
                <div className="form-grid">
                  <div className="field">
                    <label htmlFor="new_password">كلمة المرور الجديدة</label>
                    <input
                      id="new_password"
                      name="new_password"
                      type="password"
                      required
                      minLength={8}
                      disabled={isPending}
                      dir="ltr"
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="confirm_password">تأكيد كلمة المرور</label>
                    <input
                      id="confirm_password"
                      name="confirm_password"
                      type="password"
                      required
                      minLength={8}
                      disabled={isPending}
                      dir="ltr"
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-dark btn-sm" disabled={isPending} style={{ alignSelf: "flex-start" }}>
                  {isPending ? "جارٍ التغيير..." : "تغيير كلمة المرور"}
                </button>
              </form>
            </div>

            <div className="settings-row">
              <div>
                <b>اللغة</b>
                <span>العربية</span>
              </div>
              <button type="button" className="btn btn-ghost btn-sm" disabled title="قريبًا">
                تغيير
              </button>
            </div>

            <div className="settings-row" style={{ borderBottom: "none" }}>
              <div>
                <b>تسجيل الخروج</b>
                <span>الخروج من هذا الحساب</span>
              </div>
              <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
                خروج
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
