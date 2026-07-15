"use client";

import Link from "next/link";

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
}

const links = [
  { href: "/", label: "الرئيسية" },
  { href: "/about", label: "من نحن" },
  { href: "/categories", label: "المنتجات" },
  { href: "/contact", label: "تواصل معنا" },
];

export function MobileDrawer({ open, onClose }: MobileDrawerProps) {
  return (
    <div className={`mobile-drawer${open ? " open" : ""}`} id="mobileDrawer">
      <div className="mobile-drawer-overlay" onClick={onClose} />
      <div className="mobile-drawer-panel">
        <button className="mobile-drawer-close" onClick={onClose}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
          </svg>
        </button>
        {links.map((link) => (
          <Link key={link.href} href={link.href} onClick={onClose}>
            {link.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
