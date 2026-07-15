"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/utils/format";

interface OrderItem {
  product_id: string;
  product_name: string;
  product_image: string;
  quantity: number;
  color: string | null;
  size: string | null;
  price: number;
}

interface OrderDetails {
  id: string;
  order_number: string;
  created_at: string;
  total: number;
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
  items: OrderItem[];
  shipping_info: {
    full_name: string;
    phone: string;
    governorate: string;
    city: string;
    address: string;
  };
  payment_method: string;
  delivery_method: string;
  subtotal: number;
  shipping: number;
  tax: number;
  discount: number;
}

interface OrderDetailsClientProps {
  orderId: string;
}

export function OrderDetailsClient({ orderId }: OrderDetailsClientProps) {
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Simulate fetching order details - replace with actual API call
    const mockOrder: OrderDetails = {
      id: orderId,
      order_number: "ORD-1719827365421",
      created_at: new Date(Date.now() - 86400000).toISOString(),
      total: 3250,
      status: "processing",
      items: [
        {
          product_id: "1",
          product_name: "فستان صيفي مزهر",
          product_image: "/images/products/dress1.jpg",
          quantity: 2,
          color: "زهري فاتح",
          size: "M",
          price: 850,
        },
        {
          product_id: "2",
          product_name: "حقيبة جلدية فاخرة",
          product_image: "/images/products/bag1.jpg",
          quantity: 1,
          color: "أسود",
          size: null,
          price: 1550,
        },
      ],
      shipping_info: {
        full_name: "سارة أحمد",
        phone: "01012345678",
        governorate: "alex",
        city: "سموحة",
        address: "شارع فؤاد، عمارة 12، شقة 5",
      },
      payment_method: "cod",
      delivery_method: "standard",
      subtotal: 3250,
      shipping: 60,
      tax: 455,
      discount: 0,
    };

    setTimeout(() => {
      setOrder(mockOrder);
      setIsLoading(false);
    }, 500);
  }, [orderId]);

  const statusConfig: Record<OrderDetails["status"], { label: string; color: string; bg: string }> = {
    pending: { label: "قيد الانتظار", color: "#d97706", bg: "#fef3c7" },
    processing: { label: "قيد المعالجة", color: "#2563eb", bg: "#dbeafe" },
    shipped: { label: "تم الشحن", color: "#7c3aed", bg: "#ede9fe" },
    delivered: { label: "تم التوصيل", color: "#16a34a", bg: "#dcfce7" },
    cancelled: { label: "ملغي", color: "#dc2626", bg: "#fee2e2" },
  };

  const governorateNames: Record<string, string> = {
    alex: "الإسكندرية",
    cairo: "القاهرة",
    giza: "الجيزة",
  };

  const paymentMethodNames: Record<string, string> = {
    cod: "الدفع عند الاستلام",
    card: "بطاقة ائتمان",
  };

  const deliveryMethodNames: Record<string, string> = {
    standard: "التوصيل العادي",
    express: "التوصيل السريع",
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <div className="empty-state">
        <div className="loading-spinner" />
        <p style={{ color: "var(--text-muted)" }}>جاري تحميل تفاصيل الطلب...</p>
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
        <Link href="/orders" className="btn btn-outline">
          العودة للطلبات
        </Link>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="empty-state">
        <div className="icon-circle" style={{ background: "var(--pink-tint)", color: "var(--pink-deep)" }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 8v4M12 16h.01" />
          </svg>
        </div>
        <h3>لم يتم العثور على الطلب</h3>
        <p>الطلب الذي تبحثين عنه غير موجود.</p>
        <Link href="/orders" className="btn btn-primary">
          عرض جميع الطلبات
        </Link>
      </div>
    );
  }

  const status = statusConfig[order.status];

  return (
    <div className="order-details-container">
      <div className="order-details-header">
        <div className="order-number-large">{order.order_number}</div>
        <div 
          className="order-status-large"
          style={{ 
            background: status.bg, 
            color: status.color 
          }}
        >
          {status.label}
        </div>
      </div>

      <div className="order-details-grid">
        <div className="order-details-main">
          <div className="details-card">
            <h3>المنتجات</h3>
            <div className="order-items-list">
              {order.items.map((item, index) => (
                <div key={index} className="order-item-row">
                  <div className="order-item-img">
                    {item.product_image ? (
                      <img src={item.product_image} alt={item.product_name} />
                    ) : (
                      <div className="ph-block grad-1" />
                    )}
                  </div>
                  <div className="order-item-info">
                    <div className="order-item-name">{item.product_name}</div>
                    <div className="order-item-meta">
                      {item.color && <span>اللون: {item.color}</span>}
                      {item.size && <span>المقاس: {item.size}</span>}
                    </div>
                    <div className="order-item-qty">الكمية: {item.quantity}</div>
                  </div>
                  <div className="order-item-price">
                    {formatPrice(item.price * item.quantity)} ج.م
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="details-card">
            <h3>معلومات الشحن</h3>
            <div className="shipping-details">
              <div className="detail-row">
                <span className="detail-label">الاسم:</span>
                <span className="detail-value">{order.shipping_info.full_name}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">الهاتف:</span>
                <span className="detail-value">{order.shipping_info.phone}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">العنوان:</span>
                <span className="detail-value">
                  {governorateNames[order.shipping_info.governorate] || order.shipping_info.governorate}، 
                  {order.shipping_info.city}، {order.shipping_info.address}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">طريقة التوصيل:</span>
                <span className="detail-value">{deliveryMethodNames[order.delivery_method] || order.delivery_method}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">طريقة الدفع:</span>
                <span className="detail-value">{paymentMethodNames[order.payment_method] || order.payment_method}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="order-details-sidebar">
          <div className="details-card summary-card">
            <h3>ملخص الطلب</h3>
            <div className="summary-row">
              <span>تاريخ الطلب</span>
              <span>{formatDate(order.created_at)}</span>
            </div>
            <div className="summary-row">
              <span>المجموع الفرعي</span>
              <span>{formatPrice(order.subtotal)} ج.م</span>
            </div>
            <div className="summary-row">
              <span>رسوم التوصيل</span>
              <span>{formatPrice(order.shipping)} ج.م</span>
            </div>
            <div className="summary-row">
              <span>الضريبة (14%)</span>
              <span>{formatPrice(order.tax)} ج.م</span>
            </div>
            {order.discount > 0 && (
              <div className="summary-row discount">
                <span>الخصم</span>
                <span>−{formatPrice(order.discount)} ج.م</span>
              </div>
            )}
            <div className="summary-row total">
              <span>الإجمالي</span>
              <span>{formatPrice(order.total)} ج.م</span>
            </div>
          </div>

          <div className="details-card">
            <h3>حالة الطلب</h3>
            <div className="order-timeline">
              <div className="timeline-item completed">
                <div className="timeline-dot" />
                <div className="timeline-content">
                  <span className="timeline-title">تم استلام الطلب</span>
                  <span className="timeline-time">{formatDate(order.created_at)}</span>
                </div>
              </div>
              {order.status !== "cancelled" && (
                <>
                  <div className={`timeline-item ${["processing", "shipped", "delivered"].includes(order.status) ? "completed" : ""}`}>
                    <div className="timeline-dot" />
                    <div className="timeline-content">
                      <span className="timeline-title">قيد المعالجة</span>
                      <span className="timeline-time">متوقع خلال 24 ساعة</span>
                    </div>
                  </div>
                  <div className={`timeline-item ${["shipped", "delivered"].includes(order.status) ? "completed" : ""}`}>
                    <div className="timeline-dot" />
                    <div className="timeline-content">
                      <span className="timeline-title">جاري الشحن</span>
                      <span className="timeline-time">سيتم الإشعار عند الشحن</span>
                    </div>
                  </div>
                  <div className={`timeline-item ${order.status === "delivered" ? "completed" : ""}`}>
                    <div className="timeline-dot" />
                    <div className="timeline-content">
                      <span className="timeline-title">تم التوصيل</span>
                      <span className="timeline-time">2-4 أيام عمل</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          <Link href="/orders" className="btn btn-outline btn-block">
            العودة للطلبات
          </Link>
        </div>
      </div>
    </div>
  );
}
