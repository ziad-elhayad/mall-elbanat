"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Search, MoreHorizontal, Pencil, Trash2, Eye, EyeOff, Archive } from "lucide-react";
import type { ProductWithStore, Category } from "@/lib/types/database";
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
import { createClient } from "@/lib/supabase/client";

interface ProductsClientProps {
  initialProducts: ProductWithStore[];
  categories: Category[];
}

export function ProductsClient({ initialProducts, categories }: ProductsClientProps) {
  const [products, setProducts] = useState(initialProducts);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredProducts = products.filter((p) =>
    p.name_ar.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getCategoryName = (key: string) => {
    return categories.find((c) => c.key === key)?.name_ar || key;
  };

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === "active" ? "draft" : "active";
    const supabase = createClient();
    if (!supabase) return;

    // Optimistic UI update
    setProducts(products.map(p => p.id === id ? { ...p, status: newStatus } : p));

    const { error } = await supabase
      .from("products")
      .update({ status: newStatus })
      .eq("id", id);

    if (error) {
      console.error("Failed to update status:", error);
      // Revert on error
      setProducts(initialProducts);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا المنتج؟")) return;

    const supabase = createClient();
    if (!supabase) return;

    // Optimistic UI update
    setProducts(products.filter(p => p.id !== id));

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Failed to delete product:", error);
      setProducts(initialProducts);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]" style={{ fontFamily: "var(--font-display)" }}>المنتجات</h1>
          <p className="text-sm text-[var(--text-muted)]">
            إدارة منتجات المتجر، إضافة وتعديل وحذف المنتجات.
          </p>
        </div>
        <Link href="/admin/products/new">
          <Button className="bg-[var(--pink)] text-[var(--ink)] hover:bg-[var(--pink-deep)] shadow-sm hover:shadow-md transition-all rounded-[var(--radius-full)]">
            <Plus className="ml-2 h-4 w-4" />
            إضافة منتج
          </Button>
        </Link>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <Input
            placeholder="ابحث عن منتج..."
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
              <TableHead className="w-[300px] text-right">المنتج</TableHead>
              <TableHead className="text-right">القسم</TableHead>
              <TableHead className="text-right">السعر</TableHead>
              <TableHead className="text-right">المخزون</TableHead>
              <TableHead className="text-right">الحالة</TableHead>
              <TableHead className="w-[70px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredProducts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-slate-500">
                  لم يتم العثور على منتجات.
                </TableCell>
              </TableRow>
            ) : (
              filteredProducts.map((product) => (
                <TableRow key={product.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 shrink-0 rounded-[var(--radius-sm)] bg-[var(--surface-2)] overflow-hidden border border-[var(--border)]">
                        {product.images && product.images.length > 0 ? (
                          <img src={product.images[0]} alt={product.name_ar} className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[var(--text-muted)]">
                            <Archive className="h-5 w-5" />
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col overflow-hidden">
                        <span className="truncate font-medium text-[var(--text)]">
                          {product.name_ar}
                        </span>
                        <span className="truncate text-xs text-[var(--text-muted)]">
                          {product.brand || "بدون ماركة"}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-normal border-[var(--border)] text-[var(--text-muted)]">
                      {getCategoryName(product.category_key)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium text-[var(--text)]">{product.price} ج.م</span>
                      {product.discount_price && (
                        <span className="text-xs text-[var(--pink-deep)] line-through">
                          {product.discount_price} ج.م
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className={`font-medium ${product.stock_qty <= 5 ? 'text-orange-500' : product.stock_qty === 0 ? 'text-red-500' : 'text-emerald-600'}`}>
                      {product.stock_qty} قطعة
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant="outline" 
                      className={
                        product.status === "active" ? "border-emerald-200 bg-emerald-50 text-emerald-700" :
                        product.status === "draft" ? "border-amber-200 bg-amber-50 text-amber-700" :
                        "border-red-200 bg-red-50 text-red-700"
                      }
                    >
                      {product.status === "active" ? "نشط" : product.status === "draft" ? "مسودة" : "نفذت الكمية"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                     <DropdownMenu>
                      <DropdownMenuTrigger render={<button type="button" />} className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] hover:bg-[var(--surface-2)] text-[var(--text-muted)] transition-colors outline-none focus:ring-2 focus:ring-[var(--pink-tint)]">
                        <MoreHorizontal className="h-4 w-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-[160px]">
                        <DropdownMenuLabel>الإجراءات</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => handleToggleStatus(product.id, product.status)}>
                          {product.status === "active" ? (
                            <><EyeOff className="ml-2 h-4 w-4" /> إخفاء المنتج</>
                          ) : (
                            <><Eye className="ml-2 h-4 w-4" /> عرض المنتج</>
                          )}
                        </DropdownMenuItem>
                        <Link href={`/admin/products/${product.id}/edit`}>
                          <DropdownMenuItem>
                            <Pencil className="ml-2 h-4 w-4" /> تعديل البيانات
                          </DropdownMenuItem>
                        </Link>
                        <DropdownMenuItem 
                          className="text-red-600 focus:bg-red-50 focus:text-red-600"
                          onClick={() => handleDelete(product.id)}
                        >
                          <Trash2 className="ml-2 h-4 w-4" /> حذف المنتج
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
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
