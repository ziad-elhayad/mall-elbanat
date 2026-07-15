"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCartWishlist } from "@/components/providers/CartWishlistProvider";
import { formatPrice } from "@/lib/utils/format";

interface OrderData {
  order_number: string;
  full_name: string;
  phone: string;
  governorate: string;
  city: string;
  address: string;
  payment_method: string;
  delivery_method: string;
  items: Array<{
    product_id: string;
    quantity: number;
    color: string | null;
    size: string | null;
  }>;
  subtotal: number;
  shipping: number;
  tax: number;
  discount: number;
  total: number;
  created_at: string;
}

export function OrderSuccessClient() {
  const router = useRouter();
  const { refresh } = useCartWishlist();
  const [orderData, setOrderData] = useState<OrderData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Get order data from sessionStorage
    const storedOrder = sessionStorage.getItem('lastOrder');
    
    if (storedOrder) {
      setOrderData(JSON.parse(storedOrder));
      // Clear the stored order after loading
      sessionStorage.removeItem('lastOrder');
    } else {
      // If no order data, redirect to home
      router.push('/');
    }
    
    setIsLoading(false);
    
    // Refresh cart to clear it after successful order
    refresh();
  }, [router, refresh]);

  if (isLoading) {
    return (
      <div className="empty-state">
        <div className="loading-spinner" />
        <p style={{ color: "var(--text-muted)" }}>جاري تحميل تفاصيل الطلب...</p>
      </div>
    );
  }

  if (!orderData) {
    return (
      <div className="empty-state">
        <div className="icon-circle" style={{ background: "var(--pink-tint)", color: "var(--pink-deep)" }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 8v4M12 16h.01" />
          </svg>
        </div>
        <h3>لم يتم العثور على الطلب</h3>
        <p>يبدو أن هناك مشكلة في عرض تفاصيل الطلب.</p>
        <Link href="/" className="btn btn-primary">
          العودة للرئيسية
        </Link>
      </div>
    );
  }

  const governorateNames: Record<string, string> = {
    alex: "الإسكندرية",
    cairo: "القاهرة",
    giza: "الجيزة",
    dakahlia: "الدقهلية",
    sharqia: "الشرقية",
    monufia: "المنوفية",
    qalyubia: "القليوبية",
    gharbia: "الغربية",
    beheira: "البحيرة",
    aswan: "أسوان",
    asyut: "أسيوط",
    beni: "بني سويف",
    fayoum: "الفيوم",
    ismailia: "الإسماعيلية",
    luxor: "الأقصر",
    matruh: "مطروح",
    minya: "المنيا",
    new_valley: "الوادي الجديد",
    north_sinai: "شمال سيناء",
    port_said: "بورسعيد",
    red_sea: "البحر الأحمر",
    sohag: "سوهاج",
    south_sinai: "جنوب سيناء",
    suez: "السويس",
  };

  const paymentMethodNames: Record<string, string> = {
    cod: "الدفع عند الاستلام",
    card: "بطاقة ائتمان",
    apple: "Apple Pay",
    vodafone: "فودافون كاش",
  };

  const deliveryMethodNames: Record<string, string> = {
    standard: "التوصيل العادي",
    express: "التوصيل السريع",
  };

  const orderDate = new Date(orderData.created_at).toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="order-success-container">
      <div className="success-animation">
        <div className="success-circle">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
            <path d="M4 12l4 4L20 6" />
          </svg>
        </div>
      </div>
      
      <div className="success-content">
        <h1 className="success-title">تم تأكيد طلبك بنجاح!</h1>
        <p className="success-subtitle">شكرًا لتسوقك معنا. سنقوم بمعالجة طلبك في أسرع وقت.</p>
        
        <div className="order-number-card">
          <span className="order-number-label">رقم الطلب</span>
          <span className="order-number-value">{orderData.order_number}</span>
        </div>

        <div className="order-details-grid">
          <div className="order-info-card">
            <h3>معلومات الشحن</h3>
            <div className="info-row">
              <span className="info-label">الاسم:</span>
              <span className="info-value">{orderData.full_name}</span>
            </div>
            <div className="info-row">
              <span className="info-label">الهاتف:</span>
              <span className="info-value">{orderData.phone}</span>
            </div>
            <div className="info-row">
              <span className="info-label">العنوان:</span>
              <span className="info-value">
                {governorateNames[orderData.governorate] || orderData.governorate}، 
                {orderData.city}، {orderData.address}
              </span>
            </div>
            <div className="info-row">
              <span className="info-label">طريقة التوصيل:</span>
              <span className="info-value">{deliveryMethodNames[orderData.delivery_method] || orderData.delivery_method}</span>
            </div>
            <div className="info-row">
              <span className="info-label">طريقة الدفع:</span>
              <span className="info-value">{paymentMethodNames[orderData.payment_method] || orderData.payment_method}</span>
            </div>
          </div>

          <div className="order-summary-card">
            <h3>ملخص الطلب</h3>
            <div className="summary-row">
              <span>تاريخ الطلب</span>
              <span>{orderDate}</span>
            </div>
            <div className="summary-row">
              <span>عدد المنتجات</span>
              <span>{orderData.items.length}</span>
            </div>
            <div className="summary-row">
              <span>المجموع الفرعي</span>
              <span>{formatPrice(orderData.subtotal)} ج.م</span>
            </div>
            <div className="summary-row">
              <span>رسوم التوصيل</span>
              <span>{formatPrice(orderData.shipping)} ج.م</span>
            </div>
            <div className="summary-row">
              <span>الضريبة (14%)</span>
              <span>{formatPrice(orderData.tax)} ج.م</span>
            </div>
            {orderData.discount > 0 && (
              <div className="summary-row discount">
                <span>الخصم</span>
                <span>−{formatPrice(orderData.discount)} ج.م</span>
              </div>
            )}
            <div className="summary-row total">
              <span>الإجمالي</span>
              <span>{formatPrice(orderData.total)} ج.م</span>
            </div>
          </div>
        </div>

        <div className="order-timeline">
          <h3>حالة الطلب</h3>
          <div className="timeline">
            <div className="timeline-item completed">
              <div className="timeline-dot" />
              <div className="timeline-content">
                <span className="timeline-title">تم استلام الطلب</span>
                <span className="timeline-time">{orderDate}</span>
              </div>
            </div>
            <div className="timeline-item">
              <div className="timeline-dot" />
              <div className="timeline-content">
                <span className="timeline-title">قيد المعالجة</span>
                <span className="timeline-time">متوقع خلال 24 ساعة</span>
              </div>
            </div>
            <div className="timeline-item">
              <div className="timeline-dot" />
              <div className="timeline-content">
                <span className="timeline-title">جاري الشحن</span>
                <span className="timeline-time">سيتم الإشعار عند الشحن</span>
              </div>
            </div>
            <div className="timeline-item">
              <div className="timeline-dot" />
              <div className="timeline-content">
                <span className="timeline-title">تم التوصيل</span>
                <span className="timeline-time">2-4 أيام عمل</span>
              </div>
            </div>
          </div>
        </div>

        <div className="success-actions">
          <Link href="/orders" className="btn btn-primary">
            عرض طلباتي
          </Link>
          <Link href="/shop" className="btn btn-outline">
            متابعة التسوق
          </Link>
        </div>
      </div>
    </div>
  );
}
