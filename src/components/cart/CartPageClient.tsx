"use client";

import Link from "next/link";
import { useState } from "react";
import { useCartWishlist } from "@/components/providers/CartWishlistProvider";
import { SafeImage } from "@/components/ui/SafeImage";
import { formatPrice } from "@/lib/utils/format";

export function CartPageClient() {
  const {
    cartItems,
    cartSubtotal,
    isLoading,
    isReady,
    error,
    updateCartQuantity,
    removeFromCart,
    pendingProductIds,
  } = useCartWishlist();

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);

  const shipping = cartItems.length > 0 ? 60 : 0;
  const discount = appliedCoupon ? 150 : (cartSubtotal >= 3000 ? 150 : 0);
  const tax = cartSubtotal * 0.14; // 14% VAT
  const total = cartSubtotal + shipping + tax - discount;

  const handleApplyCoupon = () => {
    setCouponError(null);
    
    if (!couponCode.trim()) {
      setCouponError("يرجى إدخال كود الخصم");
      return;
    }

    // Simulate coupon validation
    if (couponCode.toUpperCase() === "WELCOME" || couponCode.toUpperCase() === "SALE") {
      setAppliedCoupon(couponCode.toUpperCase());
    } else {
      setCouponError("كود الخصم غير صالح");
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
  };

  if (isLoading) {
    return (
      <div className="empty-state">
        <div className="loading-spinner" />
        <p style={{ color: "var(--text-muted)" }}>جاري تحميل السلة...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="empty-state">
        <div className="icon-circle" style={{ background: "var(--pink-tint)", color: "var(--pink-deep)" }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 8v4M12 16h.01" />
          </svg>
        </div>
        <h3>حدث خطأ</h3>
        <p style={{ color: "var(--pink-deep)" }}>{error}</p>
        <button 
          className="btn btn-outline"
          onClick={() => window.location.reload()}
        >
          إعادة المحاولة
        </button>
      </div>
    );
  }

  if (isReady && cartItems.length === 0) {
    return (
      <div className="empty-state">
        <div className="icon-circle">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 8h12l-1 12H7L6 8z" strokeLinejoin="round" />
            <path d="M9 8V6a3 3 0 016 0v2" />
          </svg>
        </div>
        <h3>سلة التسوق فارغة</h3>
        <p>أضيفي منتجاتكِ المفضلة لتظهر هنا.</p>
        <Link href="/shop" className="btn btn-primary">
          تسوقي الآن
        </Link>
      </div>
    );
  }

  return (
    <div className="cart-layout">
      <div>
        <div className="cart-items-header">
          <h3>منتجاتك ({cartItems.length})</h3>
        </div>
        
        {cartItems.map((item) => {
          const product = item.products;
          const metaParts = [
            item.color ? `اللون: ${item.color}` : null,
            item.size ? `المقاس: ${item.size}` : null,
            product.stores?.name ? `متجر ${product.stores.name}` : null,
          ].filter(Boolean);

          const isPending = pendingProductIds.has(item.product_id);
          const maxQty = product.stock_qty > 0 ? product.stock_qty : 99;
          const itemTotal = Number(product.price) * item.quantity;

          return (
            <div
              key={item.id}
              className="cart-item"
              style={{ opacity: isPending ? 0.6 : 1 }}
            >
              <Link href={product.slug?.trim() ? `/products/${product.slug}` : `/products/${product.id}`} className="cart-item-img-link">
                {product.images?.[0] ? (
                  <div className="cart-item-img" style={{ position: "relative" }}>
                    <SafeImage
                      src={product.images[0]}
                      alt={product.name_ar}
                      sizes="100px"
                      style={{ objectFit: "cover" }}
                    />
                  </div>
                ) : (
                  <div className="cart-item-img ph-block grad-1" />
                )}
              </Link>
              <div className="cart-item-info">
                <div className="cart-item-top">
                  <div>
                    <Link href={product.slug?.trim() ? `/products/${product.slug}` : `/products/${product.id}`} className="cart-item-title">
                      {product.name_ar}
                    </Link>
                    <div className="cart-item-meta">{metaParts.join(" · ")}</div>
                    <div className="cart-item-stock">
                      {product.stock_qty === 0 ? (
                        <span className="out-of-stock">نفاد المخزون</span>
                      ) : product.stock_qty <= 5 ? (
                        <span className="low-stock">باقي {product.stock_qty} قطع فقط</span>
                      ) : (
                        <span className="in-stock">متوفر</span>
                      )}
                    </div>
                  </div>
                  <div className="cart-item-price">
                    <div className="price-now">{formatPrice(product.price)} ج.م</div>
                    <div className="item-total">{formatPrice(itemTotal)} ج.م</div>
                  </div>
                </div>
                <div className="cart-item-bottom">
                  <div className="qty-stepper sm">
                    <button
                      type="button"
                      disabled={isPending || item.quantity <= 1}
                      onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                    >
                      −
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      disabled={isPending || item.quantity >= maxQty}
                      onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    className="remove-btn"
                    disabled={isPending}
                    onClick={() => removeFromCart(item.id)}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14" />
                    </svg>
                    إزالة
                  </button>
                </div>
              </div>
            </div>
          );
        })}
        
        <Link href="/shop" className="btn btn-outline" style={{ marginTop: 22 }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
          متابعة التسوق
        </Link>
      </div>

      <div className="summary-card">
        <h3>ملخص الطلب</h3>
        <div className="summary-row">
          <span>المجموع الفرعي</span>
          <span>{formatPrice(cartSubtotal)} ج.م</span>
        </div>
        <div className="summary-row">
          <span>رسوم التوصيل</span>
          <span>{formatPrice(shipping)} ج.م</span>
        </div>
        <div className="summary-row">
          <span>الضريبة (14%)</span>
          <span>{formatPrice(tax)} ج.م</span>
        </div>
        {discount > 0 && (
          <div className="summary-row discount">
            <span>الخصم{appliedCoupon && ` (${appliedCoupon})`}</span>
            <span>−{formatPrice(discount)} ج.م</span>
          </div>
        )}
        
        {!appliedCoupon && (
          <div className="promo-row">
            <input 
              type="text" 
              placeholder="كود الخصم" 
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleApplyCoupon()}
            />
            <button 
              type="button" 
              className="btn btn-outline btn-sm"
              onClick={handleApplyCoupon}
            >
              تطبيق
            </button>
          </div>
        )}
        
        {couponError && (
          <div className="coupon-error">{couponError}</div>
        )}
        
        {appliedCoupon && (
          <div className="applied-coupon">
            <span>تم تطبيق كود: {appliedCoupon}</span>
            <button 
              type="button" 
              className="remove-coupon"
              onClick={handleRemoveCoupon}
            >
              إزالة
            </button>
          </div>
        )}
        
        <div className="summary-row total">
          <span>الإجمالي</span>
          <span>{formatPrice(total)} ج.م</span>
        </div>
        <Link
          href="/checkout"
          className="btn btn-primary btn-block"
          style={{ 
            marginTop: 18, 
            pointerEvents: cartItems.length ? undefined : "none", 
            opacity: cartItems.length ? 1 : 0.5 
          }}
        >
          إتمام الطلب
        </Link>
        <p style={{ fontSize: 12, color: "var(--text-muted)", textAlign: "center", marginTop: 12, lineHeight: 1.5 }}>
          بالضغط على إتمام الطلب، أنتِ توافقين على الشروط وسياسة الخصوصية.
        </p>
      </div>
    </div>
  );
}
