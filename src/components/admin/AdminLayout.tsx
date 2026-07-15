"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Package,
  Tags,
  ShoppingCart,
  Users,
  Ticket,
  Archive,
  LogOut,
  Menu,
  ChevronLeft,
  UserCircle
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface AdminLayoutClientProps {
  children: React.ReactNode;
  userEmail: string;
}

const navItems = [
  { href: "/admin/products", label: "المنتجات", icon: <Package className="h-5 w-5" /> },
  { href: "/admin/categories", label: "الأقسام", icon: <Tags className="h-5 w-5" /> },
  { href: "/admin/orders", label: "الطلبات", icon: <ShoppingCart className="h-5 w-5" /> },
  { href: "/admin/customers", label: "العملاء", icon: <Users className="h-5 w-5" /> },
  { href: "/admin/coupons", label: "الكوبونات", icon: <Ticket className="h-5 w-5" /> },
  { href: "/admin/inventory", label: "المخزون", icon: <Archive className="h-5 w-5" /> },
  { href: "/admin/profile", label: "الملف الشخصي", icon: <UserCircle className="h-5 w-5" /> },
];

export function AdminLayoutClient({ children, userEmail }: AdminLayoutClientProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isActive = (href: string) => pathname.startsWith(href);

  async function handleLogout() {
    const supabase = createClient();
    if (supabase) await supabase.auth.signOut();
    router.push("/");
  }

  return (
    <div className="flex min-h-screen w-full bg-[var(--bg)] text-[var(--text)] dir-rtl" style={{ fontFamily: "var(--font-body)" }}>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 right-0 z-50 w-64 transform border-l border-[var(--border)] bg-[var(--surface)] transition-transform duration-200 ease-in-out lg:static lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "translate-x-full"}`}>
        <div className="flex h-16 items-center border-b border-[var(--border)] px-6">
          <Link href="/admin/products" className="flex items-center gap-3 font-bold text-[var(--text)]">
            <span className="text-2xl">🛍️</span>
            <div>
              <div className="text-lg leading-tight" style={{ fontFamily: "var(--font-display)" }}>مول البنات</div>
              <div className="text-xs font-normal text-[var(--text-muted)]">لوحة الإدارة</div>
            </div>
          </Link>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 rounded-[var(--radius-sm)] px-3 py-2.5 text-sm font-medium transition-colors ${isActive(item.href)
                  ? "bg-[var(--pink-tint)] text-[var(--pink-deep)]"
                  : "text-[var(--text-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
                }`}
            >
              {item.icon}
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="border-t border-[var(--border)] p-4">
          <Link
            href="/admin/profile"
            onClick={() => setSidebarOpen(false)}
            className={`mb-3 flex items-center gap-3 rounded-[var(--radius-sm)] px-3 py-2 transition-colors ${pathname.startsWith("/admin/profile")
                ? "bg-[var(--pink-tint)] text-[var(--pink-deep)]"
                : "hover:bg-[var(--surface-2)]"
              }`}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--pink-tint)] text-sm font-bold text-[var(--pink-deep)]">
              {userEmail.charAt(0).toUpperCase()}
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="truncate text-sm font-semibold text-[var(--text)]">المشرف</span>
              <span className="truncate text-xs text-[var(--text-muted)]">{userEmail}</span>
            </div>
          </Link>
          <div className="flex flex-col gap-2">
            <Link
              href="/"
              className="flex items-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 text-sm font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
            >
              <ChevronLeft className="h-4 w-4" />
              العودة للمتجر
            </Link>
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" />
              تسجيل الخروج
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex flex-1 flex-col overflow-hidden">
        {/* Topbar */}
        <header className="flex h-16 items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] px-4 lg:px-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-md p-2 text-[var(--text-muted)] hover:bg-[var(--surface-2)] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-lg font-semibold text-[var(--text)]" style={{ fontFamily: "var(--font-display)" }}>
              {navItems.find(item => isActive(item.href))?.label || "لوحة الإدارة"}
            </h1>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-8">
          {children}
        </div>
      </main>

    </div>
  );
}
