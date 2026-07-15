import type { Metadata } from "next";
import { Tajawal, Noto_Kufi_Arabic } from "next/font/google";
import { AppProviders } from "@/components/layout/AppProviders";
import "./globals.css";
import { cn } from "@/lib/utils";

const tajawal = Tajawal({
  subsets: ["arabic"],
  weight: ["300", "400", "500", "700", "900"],
  variable: "--font-body",
  display: "swap",
});

const notoKufi = Noto_Kufi_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "مول البنات — وجهتكِ الفاخرة للتسوق",
  description:
    "وجهتكِ الفاخرة للتسوق أونلاين — أزياء، مكياج، إكسسوارات، عطور، أحذية وحقائب.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      data-scroll-behavior="smooth"
      className={cn(tajawal.variable, notoKufi.variable)}
    >
      <body suppressHydrationWarning>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
