"use client";

import Link from "next/link";
import { ProductCard } from "@/components/products/ProductCard";
import { useCartWishlist } from "@/components/providers/CartWishlistProvider";
import { SectionHead } from "@/components/ui/SectionHead";

export function WishlistPageClient() {
  const {
    wishlistProducts,
    wishlistCount,
    isLoading,
    isReady,
    error,
    removeFromWishlist,
    pendingProductIds,
  } = useCartWishlist();

  if (isLoading) {
    return (
      <div className="wrap section">
        <SectionHead eyebrow="محفوظ لكِ" title="قائمة المفضلة" />
        <div className="empty-state">
          <p style={{ color: "var(--text-muted)" }}>جاري تحميل المفضلة...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="wrap section">
        <SectionHead eyebrow="محفوظ لكِ" title="قائمة المفضلة" />
        <div className="empty-state">
          <p style={{ color: "var(--pink-deep)" }}>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="wrap section">
      <SectionHead
        eyebrow="محفوظ لكِ"
        title="قائمة المفضلة"
        extra={
          <span className="result-count">
            <b>{wishlistCount}</b> منتجات محفوظة
          </span>
        }
      />

      {isReady && wishlistProducts.length === 0 ? (
        <div className="empty-state">
          <div className="icon-circle">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12.1 20.5c-.2 0-.4-.1-.6-.2C7 17 3.5 13.7 3.5 9.9 3.5 7.2 5.6 5 8.3 5c1.5 0 2.9.7 3.8 1.9C13 5.7 14.4 5 15.9 5c2.7 0 4.8 2.2 4.8 4.9 0 3.8-3.5 7.1-8 10.4-.2.1-.4.2-.6.2z" />
            </svg>
          </div>
          <h3>قائمة المفضلة فارغة</h3>
          <p>احفظي المنتجات التي تعجبكِ لتجديها هنا لاحقًا.</p>
          <Link href="/shop" className="btn btn-primary">
            استكشفي المنتجات
          </Link>
        </div>
      ) : (
        <div className="product-grid">
          {wishlistProducts.map((product) => (
            <div key={product.id} className="wishlist-card-wrap">
              <ProductCard product={product} />
              <button
                type="button"
                className="btn btn-outline btn-sm btn-block"
                style={{ marginTop: 10 }}
                disabled={pendingProductIds.has(product.id)}
                onClick={() => removeFromWishlist(product.id)}
              >
                {pendingProductIds.has(product.id)
                  ? "جاري الإزالة..."
                  : "إزالة من المفضلة"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
