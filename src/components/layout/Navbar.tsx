"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCartWishlist } from "@/components/providers/CartWishlistProvider";
import { createClient } from "@/lib/supabase/client";
import { MobileDrawer } from "@/components/layout/MobileDrawer";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

const navLinks = [
  { href: "/", label: "الرئيسية", key: "home" },
  { href: "/about", label: "من نحن", key: "about" },
  { href: "/categories", label: "المنتجات", key: "categories" },
  { href: "/contact", label: "تواصل معنا", key: "contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { cartCount, wishlistCount } = useCartWishlist();
  const { user } = useAuth();

  const isAdmin = user?.user_metadata?.role === "admin" || user?.app_metadata?.role === "admin";

  async function handleLogout() {
    const supabase = createClient();
    if (supabase) await supabase.auth.signOut();
    router.refresh();
    router.push("/");
  }

  const isActive = (_href: string, key: string) => {
    if (key === "home") return pathname === "/";
    if (key === "about") return pathname.startsWith("/about");
    if (key === "contact") return pathname.startsWith("/contact");
    if (key === "categories") {
      return pathname.startsWith("/categories") || pathname.startsWith("/shop");
    }
    return false;
  };

  return (
    <>
      <header className="navbar">
        <div className="wrap navbar-inner">
          <button
            className="hamburger"
            aria-label="فتح القائمة"
            onClick={() => setDrawerOpen(true)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 6h18M3 12h18M3 18h18" strokeLinecap="round" />
            </svg>
          </button>

          <Link href="/" className="logo">
            <span className="logo-mark">مب</span>
            مول البنات
          </Link>

          <nav className="nav-links">
            {navLinks.map((link) => (
              <Link
                key={link.key}
                href={link.href}
                className={isActive(link.href, link.key) ? "active" : ""}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="nav-icons">
            <button className="icon-btn" aria-label="بحث">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="7" />
                <path d="M21 21l-4.3-4.3" strokeLinecap="round" />
              </svg>
            </button>
            <Link href="/wishlist" className="icon-btn" aria-label="المفضلة">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12.1 20.5c-.2 0-.4-.1-.6-.2C7 17 3.5 13.7 3.5 9.9 3.5 7.2 5.6 5 8.3 5c1.5 0 2.9.7 3.8 1.9C13 5.7 14.4 5 15.9 5c2.7 0 4.8 2.2 4.8 4.9 0 3.8-3.5 7.1-8 10.4-.2.1-.4.2-.6.2z" />
              </svg>
              {wishlistCount > 0 && <span className="icon-badge">{wishlistCount}</span>}
            </Link>
            <Link href="/cart" className="icon-btn" aria-label="السلة">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 8h12l-1 12H7L6 8z" strokeLinejoin="round" />
                <path d="M9 8V6a3 3 0 016 0v2" />
              </svg>
              {cartCount > 0 && <span className="icon-badge">{cartCount}</span>}
            </Link>
            {isAdmin && (
              <Link href="/admin" className="icon-btn" aria-label="لوحة الإدارة" style={{ color: "var(--pink-deep)" }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="7" height="7" rx="1" />
                  <rect x="14" y="3" width="7" height="7" rx="1" />
                  <rect x="3" y="14" width="7" height="7" rx="1" />
                  <rect x="14" y="14" width="7" height="7" rx="1" />
                </svg>
              </Link>
            )}
            <ThemeToggle />
            
            {user && !user.is_anonymous ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Link href="/profile" className="avatar-btn" aria-label="حسابي" title={user.email}>
                  {user.email?.charAt(0).toUpperCase() || 'ح'}
                </Link>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="تسجيل الخروج"
                  style={{ color: 'var(--text-muted)' }}
                  onClick={handleLogout}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
                  </svg>
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginRight: '8px' }}>
                <Link href="/login" className="btn btn-outline btn-sm">
                  دخول
                </Link>
                <Link href="/signup" className="btn btn-primary btn-sm">
                  تسجيل
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  );
}
