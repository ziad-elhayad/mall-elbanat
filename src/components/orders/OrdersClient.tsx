"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/components/providers/AuthProvider";
import { formatPrice } from "@/lib/utils/format";

interface Order {
  id: string;
  order_number: string;
  created_at: string;
  total: number;
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
  items_count: number;
}

function normalizeStatus(status: string): Order["status"] {
  const map: Record<string, Order["status"]> = {
    Pending: "pending",
    pending: "pending",
    Confirmed: "processing",
    Processing: "processing",
    processing: "processing",
    Shipped: "shipped",
    shipping: "shipped",
    shipped: "shipped",
    Delivered: "delivered",
    delivered: "delivered",
    Cancelled: "cancelled",
    cancelled: "cancelled",
  };
  return map[status] ?? "processing";
}

export function OrdersClient() {
  const { user, isLoading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadOrders() {
      if (authLoading) return;

      if (!user?.id) {
        if (!cancelled) {
          setOrders([]);
          setIsLoading(false);
          setError(null);
        }
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const res = await fetch(`/api/orders?user_id=${encodeURIComponent(user.id)}`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error("فشل جلب الطلبات");
        const data = await res.json();
        const rows = (data.orders ?? []) as Array<{
          id: string;
          order_number: string;
          created_at?: string;
          ordered_at?: string;
          total: number;
          status: string;
          item_count?: number;
          order_items?: unknown[];
        }>;

        if (!cancelled) {
          setOrders(
            rows.map((o) => ({
              id: o.id,
              order_number: o.order_number,
              created_at: o.created_at || o.ordered_at || new Date().toISOString(),
              total: Number(o.total) || 0,
              status: normalizeStatus(o.status),
              items_count: o.item_count ?? o.order_items?.length ?? 0,
            }))
          );
        }
      } catch {
        if (!cancelled) setError("تعذر تحميل الطلبات. حاولي مرة أخرى.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadOrders();
    return () => {
      cancelled = true;
    };
  }, [user?.id, authLoading]);

  const statusConfig: Record<Order["status"], { label: string; color: string; bg: string }> = {
    pending: { label: "قيد الانتظار", color: "#d97706", bg: "#fef3c7" },
    processing: { label: "قيد المعالجة", color: "#2563eb", bg: "#dbeafe" },
    shipped: { label: "تم الشحن", color: "#7c3aed", bg: "#ede9fe" },
    delivered: { label: "تم التوصيل", color: "#16a34a", bg: "#dcfce7" },
    cancelled: { label: "ملغي", color: "#dc2626", bg: "#fee2e2" },
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("ar-EG", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (isLoading || authLoading) {
    return (
      <div className="empty-state">
        <div className="loading-spinner" />
        <p style={{ color: "var(--text-muted)" }}>جاري تحميل الطلبات...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="empty-state">
        <h3>سجّلي الدخول لعرض طلباتك</h3>
        <p>تسجيل الدخول مطلوب لمتابعة حالة طلباتكِ.</p>
        <Link href="/login?next=/orders" className="btn btn-primary">
          تسجيل الدخول
        </Link>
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
        <button className="btn btn-outline" onClick={() => window.location.reload()}>
          إعادة المحاولة
        </button>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="empty-state">
        <div className="icon-circle">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        </div>
        <h3>لا توجد طلبات بعد</h3>
        <p>ابدئي التسوق الآن وكوني أول عميلة لدينا!</p>
        <Link href="/shop" className="btn btn-primary">
          تسوقي الآن
        </Link>
      </div>
    );
  }

  return (
    <div className="orders-container">
      <div className="orders-grid">
        {orders.map((order) => {
          const status = statusConfig[order.status];

          return (
            <div key={order.id} className="order-card">
              <div className="order-card-header">
                <div className="order-number">{order.order_number}</div>
                <div
                  className="order-status"
                  style={{
                    background: status.bg,
                    color: status.color,
                  }}
                >
                  {status.label}
                </div>
              </div>

              <div className="order-card-body">
                <div className="order-info">
                  <span className="info-label">التاريخ:</span>
                  <span className="info-value">{formatDate(order.created_at)}</span>
                </div>
                <div className="order-info">
                  <span className="info-label">عدد المنتجات:</span>
                  <span className="info-value">{order.items_count} منتج</span>
                </div>
                <div className="order-info">
                  <span className="info-label">الإجمالي:</span>
                  <span className="info-value price">{formatPrice(order.total)} ج.م</span>
                </div>
              </div>

              <div className="order-card-footer">
                <Link href={`/orders/${order.id}`} className="btn btn-outline btn-sm">
                  عرض التفاصيل
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
