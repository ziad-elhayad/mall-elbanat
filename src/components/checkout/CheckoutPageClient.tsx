"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCartWishlist } from "@/components/providers/CartWishlistProvider";
import { formatPrice } from "@/lib/utils/format";

export function CheckoutPageClient() {
  const router = useRouter();
  const { cartItems, cartSubtotal, isLoading, isReady } = useCartWishlist();
  const [selectedPay, setSelectedPay] = useState("cod");
  const [selectedDelivery, setSelectedDelivery] = useState("standard");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);

  const shipping = cartItems.length > 0 ? 60 : 0;
  const discount = appliedCoupon ? 150 : (cartSubtotal >= 3000 ? 150 : 0);
  const tax = cartSubtotal * 0.14;
  const total = cartSubtotal + shipping + tax - discount;

  const deliveryOptions = [
    {
      id: "standard",
      title: "التوصيل العادي",
      desc: "2-4 أيام عمل",
      price: shipping,
    },
    {
      id: "express",
      title: "التوصيل السريع",
      desc: "1-2 يوم عمل",
      price: shipping + 30,
    },
  ];

  const paymentOptions = [
    {
      id: "cod",
      disabled: false,
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 12h4l3 8 4-16 3 8h4" />
        </svg>
      ),
      title: "الدفع عند الاستلام",
      desc: "ادفعي نقدًا عند وصول طلبك",
    },
    {
      id: "card",
      disabled: true,
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="2" y="5" width="20" height="14" rx="3" />
          <path d="M2 10h20" />
        </svg>
      ),
      title: "بطاقة Visa / Mastercard",
      desc: "الدفع الإلكتروني الآمن",
      badge: "قريبًا",
    },
    {
      id: "apple",
      disabled: true,
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4 12a8 8 0 1116 0 8 8 0 01-16 0z" />
          <path d="M12 8v4l3 2" />
        </svg>
      ),
      title: "Apple Pay",
      desc: "دفع سريع بلمسة واحدة",
      badge: "قريبًا",
    },
    {
      id: "vodafone",
      disabled: true,
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="5" y="2" width="14" height="20" rx="3" />
          <path d="M9 18h6" />
        </svg>
      ),
      title: "فودافون كاش",
      desc: "الدفع عبر محفظتك الإلكترونية",
      badge: "قريبًا",
    },
  ];

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (cartItems.length === 0) {
      setError("السلة فارغة. أضيفي منتجات قبل إتمام الطلب.");
      return;
    }

    // Validate stock before submitting
    const outOfStockItems = cartItems.filter(
      item => item.products.stock_qty === 0 || item.products.stock_qty < item.quantity
    );

    if (outOfStockItems.length > 0) {
      const itemNames = outOfStockItems.map(item => item.products.name_ar).join("، ");
      setError(`بعض المنتجات غير متوفرة بالكمية المطلوبة: ${itemNames}. يرجى تحديث السلة.`);
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData(e.currentTarget);
      const orderData = {
        user_id: "local", // Replace with actual user ID from auth
        full_name: formData.get("full_name"),
        phone: formData.get("phone"),
        governorate: formData.get("governorate"),
        city: formData.get("city"),
        address: formData.get("address"),
        payment_method: selectedPay,
        delivery_method: selectedDelivery,
        coupon: appliedCoupon,
        items: cartItems.map(item => ({
          product_id: item.product_id,
          quantity: item.quantity,
          color: item.color,
          size: item.size,
          price: Number(item.products.price),
        })),
        subtotal: cartSubtotal,
        shipping: selectedDelivery === "express" ? shipping + 30 : shipping,
        tax,
        discount,
        total,
      };

      // Call the API to create order
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "فشل إتمام الطلب");
      }

      // Store order data for success page
      sessionStorage.setItem('lastOrder', JSON.stringify({
        ...orderData,
        order_number: result.order.order_number,
        created_at: result.order.ordered_at,
        id: result.order.id,
      }));

      // Clear buy-now data if exists
      sessionStorage.removeItem('buyNowProduct');

      router.push('/order-success');
    } catch (err) {
      setError(err instanceof Error ? err.message : "فشل إتمام الطلب. يرجى المحاولة مرة أخرى.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleApplyCoupon = () => {
    if (couponCode.toUpperCase() === "WELCOME" || couponCode.toUpperCase() === "SALE") {
      setAppliedCoupon(couponCode.toUpperCase());
    } else {
      setError("كود الخصم غير صالح");
    }
  };

  if (isLoading) {
    return (
      <div className="empty-state">
        <div className="loading-spinner" />
        <p style={{ color: "var(--text-muted)" }}>جاري تحميل بيانات الدفع...</p>
      </div>
    );
  }

  if (!isReady || cartItems.length === 0) {
    return (
      <div className="empty-state">
        <div className="icon-circle">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 8h12l-1 12H7L6 8z" strokeLinejoin="round" />
            <path d="M9 8V6a3 3 0 016 0v2" />
          </svg>
        </div>
        <h3>السلة فارغة</h3>
        <p>أضيفي منتجات للسلة قبل إتمام الطلب.</p>
        <Link href="/shop" className="btn btn-primary">
          تسوقي الآن
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="steps-row">
        <div className="step done">
          <div className="step-circle">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
              <path d="M4 12l4 4L20 6" />
            </svg>
          </div>
          <span>السلة</span>
        </div>
        <div className="step-line" />
        <div className="step current">
          <div className="step-circle">2</div>
          <span>الشحن والدفع</span>
        </div>
        <div className="step-line" />
        <div className="step">
          <div className="step-circle">3</div>
          <span>التأكيد</span>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="checkout-layout">
          <div>
            <div className="form-card">
              <h3>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                معلومات العميل
              </h3>
              <div className="form-grid">
                <div className="field">
                  <label>الاسم الكامل *</label>
                  <input type="text" name="full_name" required placeholder="أدخلي اسمك الكامل" />
                </div>
                <div className="field">
                  <label>رقم الهاتف *</label>
                  <input type="tel" name="phone" required placeholder="01xxxxxxxxx" pattern="^01[0-9]{9}$" />
                </div>
              </div>
            </div>

            <div className="form-card">
              <h3>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 21s-7-6-7-11a7 7 0 1114 0c0 5-7 11-7 11z" />
                  <circle cx="12" cy="10" r="2.5" />
                </svg>
                عنوان الشحن
              </h3>
              <div className="form-grid">
                <div className="field">
                  <label>المحافظة *</label>
                  <select name="governorate" required>
                    <option value="">اختر المحافظة</option>
                    <option value="alex">الإسكندرية</option>
                    <option value="cairo">القاهرة</option>
                    <option value="giza">الجيزة</option>
                    <option value="dakahlia">الدقهلية</option>
                    <option value="sharqia">الشرقية</option>
                    <option value="monufia">المنوفية</option>
                    <option value="qalyubia">القليوبية</option>
                    <option value="gharbia">الغربية</option>
                    <option value="beheira">البحيرة</option>
                    <option value="aswan">أسوان</option>
                    <option value="asyut">أسيوط</option>
                    <option value="beni">بني سويف</option>
                    <option value="fayoum">الفيوم</option>
                    <option value="ismailia">الإسماعيلية</option>
                    <option value="luxor">الأقصر</option>
                    <option value="matruh">مطروح</option>
                    <option value="minya">المنيا</option>
                    <option value="new_valley">الوادي الجديد</option>
                    <option value="north_sinai">شمال سيناء</option>
                    <option value="port_said">بورسعيد</option>
                    <option value="red_sea">البحر الأحمر</option>
                    <option value="sohag">سوهاج</option>
                    <option value="south_sinai">جنوب سيناء</option>
                    <option value="suez">السويس</option>
                  </select>
                </div>
                <div className="field">
                  <label>المدينة / المنطقة *</label>
                  <input type="text" name="city" required placeholder="مثال: سموحة، مدينة نصر" />
                </div>
              </div>
              <div className="field">
                <label>العنوان بالتفصيل *</label>
                <input type="text" name="address" required placeholder="اسم الشارع، رقم العمارة، رقم الشقة" />
              </div>
            </div>

            <div className="form-card">
              <h3>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="1" y="3" width="15" height="13" />
                  <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                  <circle cx="5.5" cy="18.5" r="2.5" />
                  <circle cx="18.5" cy="18.5" r="2.5" />
                </svg>
                طريقة التوصيل
              </h3>
              {deliveryOptions.map((opt) => (
                <div
                  key={opt.id}
                  className={`pay-option${selectedDelivery === opt.id ? " selected" : ""}`}
                  onClick={() => setSelectedDelivery(opt.id)}
                >
                  <div className="pay-radio" />
                  <div className="pay-text">
                    <b>{opt.title}</b>
                    <span>{opt.desc} - {formatPrice(opt.price)} ج.م</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="form-card">
              <h3>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="2" y="5" width="20" height="14" rx="3" />
                  <path d="M2 10h20" />
                </svg>
                طريقة الدفع
              </h3>
              {paymentOptions.map((opt) => (
                <div
                  key={opt.id}
                  className={`pay-option${selectedPay === opt.id ? " selected" : ""}${opt.disabled ? " disabled" : ""}`}
                  onClick={() => !opt.disabled && setSelectedPay(opt.id)}
                >
                  <div className="pay-radio" />
                  <div className="pay-icon">{opt.icon}</div>
                  <div className="pay-text">
                    <b>{opt.title}</b>
                    <span>{opt.desc}</span>
                  </div>
                  {opt.badge && <span className="soon-badge">{opt.badge}</span>}
                </div>
              ))}
            </div>
          </div>

          <div className="summary-card">
            <h3>ملخص الطلب</h3>
            
            <div className="order-items-preview">
              {cartItems.slice(0, 3).map((item) => (
                <div key={item.id} className="order-item-preview">
                  <div className="item-info">
                    <span className="item-name">{item.products.name_ar}</span>
                    <span className="item-qty">×{item.quantity}</span>
                  </div>
                  <span className="item-price">{formatPrice(Number(item.products.price) * item.quantity)} ج.م</span>
                </div>
              ))}
              {cartItems.length > 3 && (
                <div className="more-items">+{cartItems.length - 3} منتجات أخرى</div>
              )}
            </div>

            <div className="summary-row">
              <span>عدد المنتجات</span>
              <span>{cartItems.length}</span>
            </div>
            <div className="summary-row">
              <span>المجموع الفرعي</span>
              <span>{formatPrice(cartSubtotal)} ج.م</span>
            </div>
            <div className="summary-row">
              <span>رسوم التوصيل</span>
              <span>{formatPrice(selectedDelivery === "express" ? shipping + 30 : shipping)} ج.م</span>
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
            
            <div className="summary-row total">
              <span>الإجمالي</span>
              <span>{formatPrice(total)} ج.م</span>
            </div>
            
            {error && (
              <div className="checkout-error">{error}</div>
            )}
            
            <button 
              className="btn btn-primary btn-block" 
              type="submit" 
              disabled={isSubmitting}
              style={{ marginTop: 18 }}
            >
              {isSubmitting ? "جاري معالجة الطلب..." : "تأكيد الطلب"}
            </button>
            
            <p style={{ fontSize: 12, color: "var(--text-muted)", textAlign: "center", marginTop: 12, lineHeight: 1.5 }}>
              بالضغط على تأكيد الطلب، أنتِ توافقين على الشروط وسياسة الخصوصية.
            </p>
          </div>
        </div>
      </form>
    </>
  );
}
