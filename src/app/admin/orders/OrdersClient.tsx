"use client";

import { useState, useTransition } from "react";
import { Search, Eye, Filter, Trash2 } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { createClient } from "@/lib/supabase/client";

// The profile is joined from Supabase, but we also have fields on the order itself
interface OrderRow {
  id: string;
  order_number: string;
  status: string;
  total: number;
  item_count: number;
  ordered_at: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  governorate: string | null;
  city: string | null;
  address_line: string | null;
  payment_method: string | null;
  shipping_cost: number | null;
  subtotal: number | null;
  discount: number | null;
  tax: number | null;
  profile?: {
    full_name: string | null;
    email: string | null;
  } | null;
}

interface OrdersClientProps {
  initialOrders: OrderRow[];
}

const statusMap: Record<string, { label: string; color: string }> = {
  Pending: { label: "قيد الانتظار", color: "bg-slate-100 text-slate-700 border-slate-200" },
  Confirmed: { label: "مؤكد", color: "bg-blue-50 text-blue-700 border-blue-200" },
  Processing: { label: "جاري التجهيز", color: "bg-amber-50 text-amber-700 border-amber-200" },
  Shipped: { label: "تم الشحن", color: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  Delivered: { label: "تم التوصيل", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  Cancelled: { label: "ملغي", color: "bg-red-50 text-red-700 border-red-200" },
};

export function OrdersClient({ initialOrders }: OrdersClientProps) {
  const [orders, setOrders] = useState(initialOrders);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  
  const [isPending, startTransition] = useTransition();

  // For order details dialog
  const [selectedOrder, setSelectedOrder] = useState<OrderRow | null>(null);
  const [orderDetails, setOrderDetails] = useState<any[]>([]);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  const filteredOrders = orders.filter((o) => {
    const customerName = o.full_name || o.profile?.full_name || "";
    const customerEmail = o.email || o.profile?.email || "";
    const customerPhone = o.phone || "";

    const matchesSearch = 
      o.order_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customerEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customerPhone.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesStatus = statusFilter === "all" || o.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    // Optimistic update
    setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));

    const supabase = createClient();
    if (!supabase) return;

    const { error } = await supabase
      .from("orders")
      .update({ status: newStatus })
      .eq("id", orderId);

    if (error) {
      console.error("Failed to update status:", error);
      alert("فشل تحديث حالة الطلب. تأكد من اتصالك بالإنترنت.");
      // Revert optimistic update
      setOrders(initialOrders);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا الطلب نهائياً؟")) return;

    // Optimistic update
    setOrders(orders.filter(o => o.id !== orderId));

    const supabase = createClient();
    if (!supabase) return;

    const { error } = await supabase
      .from("orders")
      .delete()
      .eq("id", orderId);

    if (error) {
      console.error("Failed to delete order:", error);
      alert("فشل حذف الطلب.");
      setOrders(initialOrders);
    }
  };

  const handleViewOrder = async (order: OrderRow) => {
    setSelectedOrder(order);
    setIsLoadingDetails(true);
    
    const supabase = createClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("order_items")
        .select(`
          *,
          products(name_ar, images)
        `)
        .eq("order_id", order.id);

      if (!error && data) {
        setOrderDetails(data);
      }
    }
    
    setIsLoadingDetails(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]" style={{ fontFamily: "var(--font-display)" }}>الطلبات</h1>
          <p className="text-sm text-[var(--text-muted)]">
            إدارة جميع الطلبات الخاصة بالمتجر.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <Input
            placeholder="ابحث برقم الطلب أو اسم العميل..."
            className="pr-10 border-[var(--border)] bg-[var(--surface)] rounded-[var(--radius-full)]"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-[var(--text-muted)]" />
          <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value ?? "all")}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="تصفية بالحالة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">كل الطلبات</SelectItem>
              {Object.entries(statusMap).map(([val, { label }]) => (
                <SelectItem key={val} value={val}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div 
        className="overflow-hidden border border-[var(--border)] bg-[var(--surface)]"
        style={{ borderRadius: "var(--radius-md)", boxShadow: "var(--shadow-card)" }}
      >
        <Table>
          <TableHeader className="bg-[var(--surface-2)]">
            <TableRow>
              <TableHead className="text-right">رقم الطلب</TableHead>
              <TableHead className="text-right">العميل</TableHead>
              <TableHead className="text-right">التاريخ</TableHead>
              <TableHead className="text-center">المنتجات</TableHead>
              <TableHead className="text-right">الإجمالي</TableHead>
              <TableHead className="text-center">الحالة</TableHead>
              <TableHead className="w-[160px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredOrders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center text-slate-500">
                  لم يتم العثور على طلبات.
                </TableCell>
              </TableRow>
            ) : (
              filteredOrders.map((order) => {
                const statusInfo = statusMap[order.status] || { label: order.status, color: "bg-slate-100" };
                const customerName = order.full_name || order.profile?.full_name || "عميل غير معروف (زائر)";
                const customerEmail = order.email || order.profile?.email || "";
                
                return (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium text-[var(--text)]">
                      #{order.order_number}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium text-[var(--text)]">{customerName}</span>
                        {customerEmail && <span className="text-xs text-[var(--text-muted)]">{customerEmail}</span>}
                        {order.phone && <span className="text-xs text-[var(--text-muted)]">{order.phone}</span>}
                      </div>
                    </TableCell>
                    <TableCell className="text-[var(--text-muted)]">
                      {new Date(order.ordered_at).toLocaleDateString('ar-EG')}
                    </TableCell>
                    <TableCell className="text-center text-[var(--text-muted)]">
                      {order.item_count}
                    </TableCell>
                    <TableCell className="font-semibold text-[var(--text)]">
                      {order.total} ج.م
                    </TableCell>
                    <TableCell className="text-center">
                      <Select 
                        value={order.status} 
                        onValueChange={(val) => val && handleStatusChange(order.id, val)}
                      >
                        <SelectTrigger className={`h-8 w-[130px] border ${statusInfo.color}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(statusMap).map(([val, { label }]) => (
                            <SelectItem key={val} value={val}>{label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" onClick={() => handleViewOrder(order)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-700" onClick={() => handleDeleteOrder(order.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Order Details Dialog */}
      <Dialog open={!!selectedOrder} onOpenChange={(open) => !open && setSelectedOrder(null)}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>تفاصيل الطلب #{selectedOrder?.order_number}</DialogTitle>
          </DialogHeader>
          
          <div className="py-4">
            <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4 rounded-[var(--radius-md)] bg-[var(--surface-2)] p-4 border border-[var(--border)]">
              <div>
                <p className="text-xs text-[var(--text-muted)]">العميل</p>
                <p className="font-medium text-[var(--text)]">{selectedOrder?.full_name || selectedOrder?.profile?.full_name || "غير معروف"}</p>
                <p className="text-sm text-[var(--text-muted)]">{selectedOrder?.email || selectedOrder?.profile?.email}</p>
                <p className="text-sm text-[var(--text-muted)]">{selectedOrder?.phone}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-muted)]">عنوان الشحن</p>
                <p className="text-sm text-[var(--text)]">{selectedOrder?.governorate ? `${selectedOrder.governorate} - ${selectedOrder.city}` : ""}</p>
                <p className="text-sm text-[var(--text)]">{selectedOrder?.address_line}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-muted)]">طريقة الدفع</p>
                <p className="text-sm text-[var(--text)] font-medium">
                  {selectedOrder?.payment_method === 'cod' ? 'الدفع عند الاستلام' : 
                   selectedOrder?.payment_method === 'card' ? 'بطاقة ائتمانية' : 
                   selectedOrder?.payment_method || 'غير محدد'}
                </p>
              </div>
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-xs text-[var(--text-muted)] mb-1">حالة الطلب</p>
                  <Badge variant="outline" className={statusMap[selectedOrder?.status || "Pending"]?.color}>
                    {statusMap[selectedOrder?.status || "Pending"]?.label}
                  </Badge>
                </div>
                <div className="text-left">
                  <p className="text-xs text-[var(--text-muted)]">تاريخ الطلب</p>
                  <p className="font-medium text-[var(--text)]">{selectedOrder ? new Date(selectedOrder.ordered_at).toLocaleDateString('ar-EG') : ''}</p>
                </div>
              </div>
            </div>

            <h3 className="mb-3 font-semibold text-[var(--text)]">المنتجات المطلوبة</h3>
            
            {isLoadingDetails ? (
              <div className="flex h-24 items-center justify-center">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-pink-500 border-t-transparent" />
              </div>
            ) : orderDetails.length === 0 ? (
              <p className="text-center text-sm text-slate-500">لا توجد تفاصيل متاحة.</p>
            ) : (
              <div className="space-y-3">
                {orderDetails.map((item) => (
                  <div key={item.id} className="flex items-center gap-4 rounded-[var(--radius-sm)] border border-[var(--border)] p-3 shadow-sm">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-[var(--radius-sm)] bg-[var(--surface-2)]">
                      {item.products?.images?.[0] ? (
                        <img src={item.products.images[0]} alt={item.products.name_ar} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-[var(--surface-2)] text-xs text-[var(--text-muted)]">بدون صورة</div>
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-[var(--text)]">{item.products?.name_ar || "منتج محذوف"}</h4>
                      <div className="mt-1 flex gap-3 text-xs text-[var(--text-muted)]">
                        {item.color && <span>اللون: {item.color}</span>}
                        {item.size && <span>المقاس: {item.size}</span>}
                      </div>
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-[var(--text)]">{item.price} ج.م</p>
                      <p className="text-xs text-[var(--text-muted)]">الكمية: {item.quantity}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
