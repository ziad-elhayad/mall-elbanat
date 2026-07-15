"use client";

import { memo } from "react";
import Link from "next/link";
import { AddToCartButton } from "@/components/products/AddToCartButton";
import { WishlistButton } from "@/components/products/WishlistButton";
import { SafeImage } from "@/components/ui/SafeImage";
import type { ProductWithStore } from "@/lib/types/database";
import { formatPrice, formatRating } from "@/lib/utils/format";

interface ProductCardProps {
  product: ProductWithStore;
  priority?: boolean;
}

const CATEGORY_LABELS: Record<string, string> = {
  fashion: "الأزياء",
  cosmetics: "مكياج وعناية",
  accessories: "إكسسوارات",
  perfume: "عطور",
  shoes: "أحذية",
  bags: "حقائب",
};

function ProductCardComponent({ product, priority = false }: ProductCardProps) {
  const storeName = product.stores?.name ?? product.brand ?? "";
  const displayName = product.name_ar;
  const mainImage = product.images?.[0];
  const hasDiscount = Boolean(
    product.discount_price && product.discount_price < product.price
  );
  const isOutOfStock = product.stock_qty === 0;
  const productHref = product.slug?.trim()
    ? `/products/${product.slug}`
    : `/products/${product.id}`;
  const categoryLabel =
    CATEGORY_LABELS[product.category_key] ?? product.category_key;
  const discountPercent = hasDiscount
    ? Math.round(
        ((product.price - product.discount_price!) / product.price) * 100
      )
    : 0;

  return (
    <article className={`product-card${isOutOfStock ? " is-out" : ""}`}>
      <div className="product-media">
        <div className="product-badges">
          {hasDiscount && (
            <span className="product-badge sale">خصم {discountPercent}%</span>
          )}
          {!hasDiscount && product.is_featured && (
            <span className="product-badge new">جديد</span>
          )}
          {isOutOfStock && (
            <span className="product-badge out-badge">نفاد المخزون</span>
          )}
        </div>

        <WishlistButton productId={product.id} />

        <Link
          href={productHref}
          className="product-media-link"
          aria-label={displayName}
          tabIndex={-1}
        >
          {mainImage ? (
            <SafeImage
              src={mainImage}
              alt={displayName}
              className="product-img"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              priority={priority}
            />
          ) : (
            <div className="ph-fill ph-block grad-1" aria-hidden />
          )}
          <span className="product-media-veil" aria-hidden />
        </Link>

        <div className="quick-actions">
          <AddToCartButton
            productId={product.id}
            className="qa-btn"
            disabled={isOutOfStock}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M6 8h12l-1 12H7L6 8z" />
              <path d="M9 8V6a3 3 0 016 0v2" />
            </svg>
            <span>أضيفي للسلة</span>
          </AddToCartButton>
          <Link
            href={productHref}
            className="qa-btn icon-only"
            onClick={(e) => e.stopPropagation()}
            aria-label="عرض التفاصيل"
            title="عرض التفاصيل"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </Link>
        </div>
      </div>

      <div className="product-info">
        <div className="product-meta">
          {categoryLabel && (
            <span className="product-category">{categoryLabel}</span>
          )}
          {product.rating > 0 && (
            <span className="product-rating" title={`${product.review_count} تقييم`}>
              <svg viewBox="0 0 24 24" aria-hidden>
                <path d="M12 2l2.9 6.3 6.9.8-5.1 4.6 1.4 6.8L12 17l-6.1 3.5 1.4-6.8-5.1-4.6 6.9-.8z" />
              </svg>
              <span>{formatRating(product.rating, product.review_count)}</span>
            </span>
          )}
        </div>

        <Link href={productHref} className="product-card-link">
          <h3 className="product-title">{displayName}</h3>
          {storeName && <p className="product-store">{storeName}</p>}
        </Link>

        <div className="product-price">
          <span className="price-now">
            {formatPrice(hasDiscount ? product.discount_price! : product.price)}
            <span className="price-currency"> ج.م</span>
          </span>
          {hasDiscount && (
            <span className="price-old">{formatPrice(product.price)} ج.م</span>
          )}
        </div>
      </div>
    </article>
  );
}

export const ProductCard = memo(ProductCardComponent);

export function ProductGrid({ products }: { products: ProductWithStore[] }) {
  if (products.length === 0) {
    return (
      <div className="empty-state" style={{ padding: "60px 20px" }}>
        <div className="icon-circle" style={{ margin: "0 auto 16px" }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
          </svg>
        </div>
        <h3 style={{ marginBottom: 8 }}>لا توجد منتجات حالياً</h3>
        <p style={{ color: "var(--text-muted)", fontSize: 14 }}>
          سيتم إضافة منتجات قريباً. تابعينا!
        </p>
      </div>
    );
  }

  return (
    <div className="product-grid">
      {products.map((product, index) => (
        <ProductCard key={product.id} product={product} priority={index < 4} />
      ))}
    </div>
  );
}
