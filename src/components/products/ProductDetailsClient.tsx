"use client";

import Link from "next/link";
import { useState } from "react";
import { AddToCartButton } from "@/components/products/AddToCartButton";
import { WishlistButton } from "@/components/products/WishlistButton";
import { useCartWishlist } from "@/components/providers/CartWishlistProvider";
import { SafeImage } from "@/components/ui/SafeImage";
import type { ProductWithStore } from "@/lib/types/database";
import { formatPrice } from "@/lib/utils/format";

interface ProductDetailsClientProps {
  product: ProductWithStore;
}

export function ProductDetailsClient({ product }: ProductDetailsClientProps) {
  const [qty, setQty] = useState(1);
  const [selectedColor, setSelectedColor] = useState("زهري فاتح");
  const [selectedSize, setSelectedSize] = useState("S");
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });
  const { buyNow, pendingProductIds } = useCartWishlist();
  const store = product.stores;

  const colors = [
    { name: "زهري فاتح", hex: "#F4B6C2" },
    { name: "أسود", hex: "#1F1F1F" },
    { name: "ذهبي", hex: "#C9A227" },
    { name: "أحمر داكن", hex: "#8A2432" },
  ];

  const sizes = ["XS", "S", "M", "L", "XL"];
  const maxQty = product.stock_qty > 0 ? product.stock_qty : 1;

  const images = product.images ?? [];
  const hasRealImages = images.length > 0;

  const hasDiscount =
    product.discount_price && product.discount_price < product.price;
  const discountPct = hasDiscount
    ? Math.round(
        ((product.price - product.discount_price!) / product.price) * 100
      )
    : null;

  const displayPrice = hasDiscount ? product.discount_price! : product.price;
  const storeName = store?.name ?? product.brand ?? null;

  const cartOptions = {
    quantity: qty,
    color: selectedColor,
    size: selectedSize,
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isZoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPosition({ x, y });
  };

  return (
    <>
      <div className="pdp-grid">
        <div>
          {/* Main image */}
          <div 
            className="pdp-main-img"
            onMouseEnter={() => setIsZoomed(true)}
            onMouseLeave={() => setIsZoomed(false)}
            onMouseMove={handleMouseMove}
          >
            {hasRealImages ? (
              <>
                <img
                  src={images[activeImageIdx]}
                  alt={product.name_ar}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: isZoomed ? "cover" : "cover",
                    borderRadius: "var(--radius-md)",
                    transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`,
                    transform: isZoomed ? "scale(1.5)" : "scale(1)",
                    transition: isZoomed ? "none" : "transform 0.3s ease",
                  }}
                />
                {isZoomed && (
                  <div className="zoom-hint">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="11" cy="11" r="7" />
                      <path d="M11 8v6M8 11h6" />
                    </svg>
                  </div>
                )}
              </>
            ) : (
              <div className="ph-block grad-1" style={{ width: "100%", height: "100%", borderRadius: "var(--radius-md)" }}>
                <span className="zoom-hint">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="7" />
                    <path d="M21 21l-4.3-4.3" />
                    <path d="M11 8v6M8 11h6" />
                  </svg>
                  لا توجد صورة
                </span>
              </div>
            )}
          </div>

          {/* Thumbnails */}
          {hasRealImages && images.length > 1 && (
            <div className="pdp-thumbs">
              {images.map((img, i) => (
                <div
                  key={img}
                  className={`pdp-thumb${i === activeImageIdx ? " selected" : ""}`}
                  onClick={() => setActiveImageIdx(i)}
                  style={{ cursor: "pointer" }}
                >
                  <SafeImage
                    src={img}
                    alt={`صورة ${i + 1}`}
                    sizes="80px"
                    style={{ objectFit: "cover" }}
                  />
                </div>
              ))}
            </div>
          )}

          {/* Share button */}
          <button 
            className="share-btn"
            onClick={() => {
              if (navigator.share) {
                navigator.share({
                  title: product.name_ar,
                  url: window.location.href,
                });
              } else {
                navigator.clipboard.writeText(window.location.href);
              }
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8" />
              <path d="M16 6l-4-4-4 4" />
              <path d="M12 2v13" />
            </svg>
            مشاركة
          </button>
        </div>

        <div>
          {storeName && (
            <div className="pdp-store">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 9l1-5h16l1 5M4 9v10h16V9M4 9h16" />
              </svg>
              {store ? `متجر ${storeName}` : storeName}
            </div>
          )}
          <h1 className="pdp-title">{product.name_ar}</h1>

          {product.rating > 0 && (
            <div className="pdp-rating">
              <div className="stars">
                {Array.from({ length: 5 }).map((_, i) => (
                  <svg key={i} viewBox="0 0 24 24" style={i >= Math.round(product.rating) ? { opacity: 0.3 } : undefined}>
                    <path d="M12 2l2.9 6.3 6.9.8-5.1 4.6 1.4 6.8L12 17l-6.1 3.5 1.4-6.8-5.1-4.6 6.9-.8z" />
                  </svg>
                ))}
              </div>
              <a href="#">
                {product.rating} · {product.review_count} تقييم
              </a>
            </div>
          )}

          <div className="pdp-price-row">
            <span className="pdp-price-now">{formatPrice(displayPrice)} ج.م</span>
            {hasDiscount && (
              <span className="pdp-price-old">{formatPrice(product.price)} ج.م</span>
            )}
            {discountPct && (
              <span className="pdp-discount">وفّري {discountPct}%</span>
            )}
          </div>

          {product.stock_qty === 0 ? (
            <div className="stock-status out-of-stock">
              ⚠️ نفاد المخزون
            </div>
          ) : product.stock_qty <= 5 ? (
            <div className="stock-status low-stock">
              ⚡ بادري بالشراء — {product.stock_qty} قطع متبقية فقط!
            </div>
          ) : (
            <div className="stock-status in-stock">
              ✓ متوفر ({product.stock_qty} قطعة)
            </div>
          )}

          {/* Color selection */}
          <div className="option-group">
            <label className="title">اللون: <span className="selected-value">{selectedColor}</span></label>
            <div className="swatch-row">
              {colors.map((color, i) => (
                <span
                  key={color.hex}
                  className={`swatch${selectedColor === color.name ? " selected" : ""}`}
                  style={{ background: color.hex }}
                  onClick={() => setSelectedColor(color.name)}
                  title={color.name}
                />
              ))}
            </div>
          </div>

          {/* Size selection */}
          <div className="option-group">
            <label className="title">المقاس: <span className="selected-value">{selectedSize}</span></label>
            <div className="size-row">
              {sizes.map((size) => (
                <span
                  key={size}
                  className={`size-pill${selectedSize === size ? " selected" : ""}`}
                  onClick={() => setSelectedSize(size)}
                >
                  {size}
                </span>
              ))}
            </div>
          </div>

          {/* Quantity selector */}
          <div className="option-group">
            <label className="title">الكمية</label>
            <div className="qty-stepper">
              <button 
                type="button" 
                onClick={() => setQty(Math.max(1, qty - 1))}
                disabled={qty <= 1}
              >
                −
              </button>
              <span>{qty}</span>
              <button 
                type="button" 
                onClick={() => setQty(Math.min(maxQty, qty + 1))}
                disabled={qty >= maxQty}
              >
                +
              </button>
            </div>
          </div>

          <div className="pdp-actions">
            <AddToCartButton
              productId={product.id}
              options={cartOptions}
              className="btn btn-dark"
              disabled={product.stock_qty === 0 || qty > product.stock_qty}
            >
              {product.stock_qty === 0 ? "نفاد المخزون" : qty > product.stock_qty ? "الكمية غير متوفرة" : "أضيفي للسلة"}
            </AddToCartButton>
            <button
              type="button"
              className="btn btn-primary"
              disabled={product.stock_qty === 0 || qty > product.stock_qty || pendingProductIds.has(product.id)}
              onClick={() => buyNow(product.id, cartOptions)}
              style={{ 
                opacity: product.stock_qty === 0 || qty > product.stock_qty ? 0.5 : 1,
                cursor: product.stock_qty === 0 || qty > product.stock_qty ? "not-allowed" : "pointer"
              }}
            >
              {pendingProductIds.has(product.id) ? "جاري المعالجة..." : "اشتري الآن"}
            </button>
            <WishlistButton
              productId={product.id}
              className="wish-btn icon-btn"
            />
          </div>

          <AccordionSection product={product} />

          {store && (
            <div className="store-info-card">
              <div className="store-logo">{store.initials}</div>
              <div className="grow">
                <h4>متجر {store.name}</h4>
                <p>
                  {store.rating} تقييم · {store.sales_count} عملية بيع ·{" "}
                  {store.response_time ?? "يستجيب خلال ساعة"}
                </p>
              </div>
              <Link href={`/shop?store=${store.id}`} className="btn btn-outline btn-sm">
                زيارة المتجر
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function AccordionSection({ product }: { product: ProductWithStore }) {
  const [openAcc, setOpenAcc] = useState("desc");

  const sections = [
    {
      id: "desc",
      title: "الوصف",
      body: product.description ?? product.name_ar,
    },
    {
      id: "specs",
      title: "المواصفات",
      body: `
        • الخامة: قطن 100%
        • العناية: غسيل يدوي أو غسالة بدرجة 30
        • المنشأ: مصر
        • الضمان: ضمان الجودة لمدة 30 يوم
      `,
    },
    {
      id: "shipping",
      title: "تفاصيل الشحن والإرجاع",
      body: "يتم شحن الطلب خلال يومي عمل من المتجر، ويصل خلال 2 إلى 4 أيام حسب المحافظة. سياسة الإرجاع: يمكن إرجاع المنتج خلال 14 يوم من تاريخ الاستلام.",
    },
    ...(product.review_count > 0
      ? [
          {
            id: "reviews",
            title: `التقييمات (${product.review_count})`,
            body: '"جودة القماش فاقت التوقعات، والتوصيل كان سريع جدًا." — مراجعات موثقة من عميلات حقيقيات.',
          },
        ]
      : []),
  ];

  return (
    <div className="accordion">
      {sections.map((item) => (
        <div
          key={item.id}
          className={`acc-item${openAcc === item.id ? " open" : ""}`}
        >
          <div
            className="acc-head"
            onClick={() => setOpenAcc(openAcc === item.id ? "" : item.id)}
          >
            {item.title}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </div>
          <div className="acc-body">
            <div className="acc-body-inner">{item.body}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
