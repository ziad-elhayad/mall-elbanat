"use client";

import { useState, useTransition } from "react";
import { Plus, Search, MoreHorizontal, Pencil, Trash2, Ticket, CheckCircle2, Ban } from "lucide-react";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

interface Coupon {
  id: string;
  code: string;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  min_order_value: number | null;
  max_discount: number | null;
  usage_limit: number | null;
  used_count: number;
  starts_at: string;
  expires_at: string | null;
  is_active: boolean;
  created_at: string;
}

interface CouponsClientProps {
  initialCoupons: Coupon[];
}

export function CouponsClient({ initialCoupons }: CouponsClientProps) {
  const router = useRouter();
  const [coupons, setCoupons] = useState(initialCoupons);
  const [searchQuery, setSearchQuery] = useState("");
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  const filteredCoupons = coupons.filter((c) =>
    c.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleOpenDialog = (coupon?: Coupon) => {
    setError("");
    setEditingCoupon(coupon || null);
    setIsDialogOpen(true);
  };

  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    const newStatus = !currentStatus;
    setCoupons(coupons.map(c => c.id === id ? { ...c, is_active: newStatus } : c));

    const supabase = createClient();
    if (!supabase) return;

    const { error } = await supabase
      .from("coupons")
      .update({ is_active: newStatus })
      .eq("id", id);

    if (error) {
      setCoupons(initialCoupons);
      alert("فشل تحديث حالة الكوبون");
    } else {
      router.refresh();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا الكوبون نهائياً؟")) return;

    setCoupons(coupons.filter(c => c.id !== id));

    const supabase = createClient();
    if (!supabase) return;

    const { error } = await supabase
      .from("coupons")
      .delete()
      .eq("id", id);

    if (error) {
      setCoupons(initialCoupons);
      alert("فشل حذف الكوبون");
    } else {
      router.refresh();
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    
    const formData = new FormData(e.currentTarget);
    const code = (formData.get("code") as string).toUpperCase();
    const discount_type = formData.get("discount_type") as string;
    const discount_value = parseFloat(formData.get("discount_value") as string);
    const min_order_value = formData.get("min_order_value") ? parseFloat(formData.get("min_order_value") as string) : null;
    const usage_limit = formData.get("usage_limit") ? parseInt(formData.get("usage_limit") as string, 10) : null;
    const expires_at_raw = formData.get("expires_at") as string;
    const expires_at = expires_at_raw ? new Date(expires_at_raw).toISOString() : null;

    const couponData = {
      code,
      discount_type,
      discount_value,
      min_order_value,
      usage_limit,
      expires_at,
    };

    startTransition(async () => {
      const supabase = createClient();
      if (!supabase) return;

      if (editingCoupon) {
        const { error: updateError } = await supabase
          .from("coupons")
          .update(couponData)
          .eq("id", editingCoupon.id);
        
        if (updateError) {
          setError(updateError.message);
          return;
        }
      } else {
        const { error: insertError } = await supabase
          .from("coupons")
          .insert(couponData);

        if (insertError) {
          setError(insertError.message);
          return;
        }
      }

      setIsDialogOpen(false);
      window.location.reload(); 
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]" style={{ fontFamily: "var(--font-display)" }}>الكوبونات</h1>
          <p className="text-sm text-[var(--text-muted)]">
            إدارة كوبونات الخصم، أنواعها وحدود استخدامها.
          </p>
        </div>
        <Button className="bg-[var(--pink)] text-[var(--ink)] hover:bg-[var(--pink-deep)] shadow-sm hover:shadow-md transition-all rounded-[var(--radius-full)]" onClick={() => handleOpenDialog()}>
          <Plus className="ml-2 h-4 w-4" />
          كوبون جديد
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <Input
            placeholder="ابحث بكود الخصم..."
            className="pr-10 border-[var(--border)] bg-[var(--surface)] rounded-[var(--radius-full)]"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div 
        className="overflow-hidden border border-[var(--border)] bg-[var(--surface)]"
        style={{ borderRadius: "var(--radius-md)", boxShadow: "var(--shadow-card)" }}
      >
        <Table>
          <TableHeader className="bg-[var(--surface-2)]">
            <TableRow>
              <TableHead className="text-right">كود الخصم</TableHead>
              <TableHead className="text-right">الخصم</TableHead>
              <TableHead className="text-center">الاستخدام</TableHead>
              <TableHead className="text-center">تاريخ الانتهاء</TableHead>
              <TableHead className="text-center">الحالة</TableHead>
              <TableHead className="w-[70px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredCoupons.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-slate-500">
                  لم يتم العثور على كوبونات.
                </TableCell>
              </TableRow>
            ) : (
              filteredCoupons.map((coupon) => {
                const isExpired = coupon.expires_at ? new Date(coupon.expires_at) < new Date() : false;
                
                return (
                  <TableRow key={coupon.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--pink-tint)] text-[var(--pink-deep)]">
                          <Ticket className="h-5 w-5" />
                        </div>
                        <div className="flex flex-col">
                          <span className="font-bold tracking-wider text-[var(--text)]">{coupon.code}</span>
                          {coupon.min_order_value && (
                            <span className="text-[10px] text-[var(--text-muted)]">أدنى طلب: {coupon.min_order_value} ج.م</span>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="font-semibold text-[var(--text)]">
                        {coupon.discount_type === 'percentage' 
                          ? `${coupon.discount_value}%` 
                          : `${coupon.discount_value} ج.م`}
                      </span>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex flex-col items-center">
                        <span className="text-sm font-medium">{coupon.used_count}</span>
                        <span className="text-xs text-[var(--text-muted)]">
                          من {coupon.usage_limit ? coupon.usage_limit : "غير محدود"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      {coupon.expires_at ? (
                        <span className={`text-sm ${isExpired ? 'text-red-500 font-medium' : 'text-[var(--text-muted)]'}`}>
                          {new Date(coupon.expires_at).toLocaleDateString('ar-EG')}
                        </span>
                      ) : (
                        <span className="text-xs text-[var(--text-muted)]">لا يوجد</span>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      {isExpired ? (
                        <Badge variant="outline" className="border-red-200 bg-red-50 text-red-700">منتهي</Badge>
                      ) : coupon.is_active ? (
                        <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-emerald-700">نشط</Badge>
                      ) : (
                        <Badge variant="outline" className="border-slate-200 bg-slate-50 text-slate-700">معطل</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger render={<button type="button" />} className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] hover:bg-[var(--surface-2)] text-[var(--text-muted)] transition-colors outline-none focus:ring-2 focus:ring-[var(--pink-tint)]">
                          <MoreHorizontal className="h-4 w-4" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-[160px]">
                          <DropdownMenuLabel>الإجراءات</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => handleToggleStatus(coupon.id, coupon.is_active)}>
                            {coupon.is_active ? (
                              <><Ban className="ml-2 h-4 w-4" /> تعطيل الكوبون</>
                            ) : (
                              <><CheckCircle2 className="ml-2 h-4 w-4" /> تفعيل الكوبون</>
                            )}
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleOpenDialog(coupon)}>
                            <Pencil className="ml-2 h-4 w-4" /> تعديل
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            className="text-red-600 focus:bg-red-50 focus:text-red-600"
                            onClick={() => handleDelete(coupon.id)}
                          >
                            <Trash2 className="ml-2 h-4 w-4" /> حذف نهائي
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>{editingCoupon ? "تعديل الكوبون" : "إضافة كوبون جديد"}</DialogTitle>
              <DialogDescription>
                أدخل تفاصيل الكوبون. نسبة الخصم أو قيمته الثابتة.
              </DialogDescription>
            </DialogHeader>
            
            {error && (
              <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                {error}
              </div>
            )}

            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">كود الخصم <span className="text-red-500">*</span></label>
                <Input name="code" required defaultValue={editingCoupon?.code} placeholder="مثال: SUMMER24" className="uppercase" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">نوع الخصم</label>
                  <Select name="discount_type" defaultValue={editingCoupon?.discount_type || "percentage"}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percentage">نسبة مئوية (%)</SelectItem>
                      <SelectItem value="fixed">مبلغ ثابت (ج.م)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">قيمة الخصم <span className="text-red-500">*</span></label>
                  <Input name="discount_value" type="number" step="0.01" required defaultValue={editingCoupon?.discount_value} placeholder="20" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">الحد الأدنى للطلب (اختياري)</label>
                  <Input name="min_order_value" type="number" step="0.01" defaultValue={editingCoupon?.min_order_value || ""} placeholder="مثال: 500" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">حد الاستخدام (اختياري)</label>
                  <Input name="usage_limit" type="number" defaultValue={editingCoupon?.usage_limit || ""} placeholder="مثال: 100 مرة" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">تاريخ الانتهاء (اختياري)</label>
                <Input 
                  name="expires_at" 
                  type="date" 
                  defaultValue={editingCoupon?.expires_at ? new Date(editingCoupon.expires_at).toISOString().split('T')[0] : ""} 
                />
              </div>
            </div>
            
            <DialogFooter>
              <Button type="button" variant="outline" className="border-[var(--border)] text-[var(--text)] hover:text-[var(--pink-deep)]" onClick={() => setIsDialogOpen(false)}>إلغاء</Button>
              <Button type="submit" disabled={isPending} className="bg-[var(--pink)] text-[var(--ink)] hover:bg-[var(--pink-deep)] shadow-sm">
                {isPending ? "جاري الحفظ..." : "حفظ الكوبون"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
