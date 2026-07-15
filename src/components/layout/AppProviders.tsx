"use client";

import { usePathname } from "next/navigation";
import { ActionFeedback } from "@/components/layout/ActionFeedback";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { CartWishlistProvider } from "@/components/providers/CartWishlistProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  // Admin has its own layout chrome — skip storefront nav/footer/cart JS
  if (isAdmin) {
    return (
      <ThemeProvider>
        <AuthProvider>{children}</AuthProvider>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <AuthProvider>
        <CartWishlistProvider>
          <Navbar />
          <main>{children}</main>
          <Footer />
          <ActionFeedback />
        </CartWishlistProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
