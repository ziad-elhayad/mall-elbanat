"use client";

import { useState } from "react";
import { Search, Ban, CheckCircle2, User as UserIcon } from "lucide-react";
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
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

interface CustomerRow {
  id: string;
  full_name: string | null;
  email: string | null;
  avatar_initial: string | null;
  created_at: string;
  is_blocked: boolean;
  total_orders: number;
  total_spending: number;
}

interface CustomersClientProps {
  initialCustomers: CustomerRow[];
}

export function CustomersClient({ initialCustomers }: CustomersClientProps) {
  const router = useRouter();
  const [customers, setCustomers] = useState(initialCustomers);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredCustomers = customers.filter((c) =>
    (c.full_name?.toLowerCase() || "").includes(searchQuery.toLowerCase()) ||
    (c.email?.toLowerCase() || "").includes(searchQuery.toLowerCase())
  );

  const handleToggleBlock = async (id: string, currentStatus: boolean) => {
    if (!confirm(`هل أنت متأكد من ${currentStatus ? 'إلغاء حظر' : 'حظر'} هذا العميل؟`)) return;
    
    const newStatus = !currentStatus;
    
    // Optimistic UI update
    setCustomers(customers.map(c => c.id === id ? { ...c, is_blocked: newStatus } : c));

    const supabase = createClient();
    if (!supabase) return;

    const { error } = await supabase
      .from("profiles")
      .update({ is_blocked: newStatus })
      .eq("id", id);

    if (error) {
      console.error("Failed to update status:", error);
      alert("فشل تحديث حالة العميل.");
      // Revert on error
      setCustomers(initialCustomers);
    } else {
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]" style={{ fontFamily: "var(--font-display)" }}>العملاء</h1>
          <p className="text-sm text-[var(--text-muted)]">
            إدارة بيانات العملاء، ومتابعة نشاطاتهم وحظرهم إذا لزم الأمر.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <Input
            placeholder="ابحث بالاسم، البريد الإلكتروني..."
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
              <TableHead className="text-right w-[300px]">العميل</TableHead>
              <TableHead className="text-center">تاريخ التسجيل</TableHead>
              <TableHead className="text-center">إجمالي الطلبات</TableHead>
              <TableHead className="text-center">إجمالي المدفوعات</TableHead>
              <TableHead className="text-center">الحالة</TableHead>
              <TableHead className="w-[120px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredCustomers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-slate-500">
                  لم يتم العثور على عملاء.
                </TableCell>
              </TableRow>
            ) : (
              filteredCustomers.map((customer) => (
                <TableRow key={customer.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--text-muted)] font-bold overflow-hidden border border-[var(--border)]">
                        {customer.avatar_initial ? (
                          customer.avatar_initial.toUpperCase()
                        ) : (
                          <UserIcon className="h-5 w-5" />
                        )}
                      </div>
                      <div className="flex flex-col overflow-hidden">
                        <span className="truncate font-medium text-[var(--text)]">
                          {customer.full_name || "بدون اسم"}
                        </span>
                        <span className="truncate text-xs text-[var(--text-muted)]">
                          {customer.email}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-center text-[var(--text-muted)]">
                    {new Date(customer.created_at).toLocaleDateString('ar-EG')}
                  </TableCell>
                  <TableCell className="text-center font-medium text-[var(--text)]">
                    {customer.total_orders} طلب
                  </TableCell>
                  <TableCell className="text-center font-bold text-[var(--pink-deep)]">
                    {customer.total_spending} ج.م
                  </TableCell>
                  <TableCell className="text-center">
                    {customer.is_blocked ? (
                      <Badge variant="outline" className="border-red-200 bg-red-50 text-red-700">
                        محظور
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-emerald-700">
                        نشط
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className={customer.is_blocked ? "text-emerald-600 hover:text-emerald-700" : "text-red-600 hover:text-red-700"}
                      onClick={() => handleToggleBlock(customer.id, customer.is_blocked)}
                    >
                      {customer.is_blocked ? (
                        <><CheckCircle2 className="ml-2 h-4 w-4" /> فك الحظر</>
                      ) : (
                        <><Ban className="ml-2 h-4 w-4" /> حظر</>
                      )}
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
