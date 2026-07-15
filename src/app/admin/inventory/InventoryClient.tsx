"use client";

import { useState } from "react";
import { Search, Package, Save, AlertTriangle, AlertCircle, CheckCircle2 } from "lucide-react";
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

interface InventoryProduct {
  id: string;
  name_ar: string;
  stock_qty: number;
  price: number;
  images: string[];
  status: string;
  category_key: string;
}

interface InventoryClientProps {
  initialProducts: InventoryProduct[];
}

export function InventoryClient({ initialProducts }: InventoryClientProps) {
  const [products, setProducts] = useState(initialProducts);
  const [searchQuery, setSearchQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>("");
  const [isSaving, setIsSaving] = useState(false);

  const filteredProducts = products.filter((p) =>
    p.name_ar.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.category_key.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const startEditing = (id: string, currentStock: number) => {
    setEditingId(id);
    setEditValue(currentStock.toString());
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditValue("");
  };

  const saveStock = async (id: string) => {
    const newQty = parseInt(editValue, 10);
    if (isNaN(newQty) || newQty < 0) {
      alert("الكمية غير صالحة");
      return;
    }

    setIsSaving(true);
    
    const supabase = createClient();
    if (!supabase) {
      setIsSaving(false);
      return;
    }

    const { error } = await supabase
      .from("products")
      .update({ stock_qty: newQty })
      .eq("id", id);

    if (!error) {
      setProducts(products.map(p => p.id === id ? { ...p, stock_qty: newQty } : p));
      setEditingId(null);
    } else {
      alert("فشل تحديث المخزون");
    }
    
    setIsSaving(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent, id: string) => {
    if (e.key === "Enter") {
      saveStock(id);
    } else if (e.key === "Escape") {
      cancelEditing();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]" style={{ fontFamily: "var(--font-display)" }}>المخزون</h1>
          <p className="text-sm text-[var(--text-muted)]">
            تتبع مخزون المنتجات وتحديث الكميات المتاحة.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <Input
            placeholder="ابحث باسم المنتج، القسم..."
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
              <TableHead className="text-center">حالة المخزون</TableHead>
              <TableHead className="text-center w-[180px]">الكمية المتاحة</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredProducts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-slate-500">
                  لم يتم العثور على منتجات.
                </TableCell>
              </TableRow>
            ) : (
              filteredProducts.map((product) => {
                const isOutOfStock = product.stock_qty === 0;
                const isLowStock = product.stock_qty > 0 && product.stock_qty <= 5;
                const isEditing = editingId === product.id;

                return (
                  <TableRow key={product.id} className={isOutOfStock ? "bg-red-50/20" : ""}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 shrink-0 rounded-[var(--radius-sm)] bg-[var(--surface-2)] overflow-hidden border border-[var(--border)]">
                          {product.images && product.images.length > 0 ? (
                            <img src={product.images[0]} alt={product.name_ar} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[var(--text-muted)]">
                              <Package className="h-5 w-5" />
                            </div>
                          )}
                        </div>
                        <div className="flex flex-col overflow-hidden">
                          <span className="truncate font-medium text-[var(--text)]">
                            {product.name_ar}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-[var(--text-muted)]">{product.category_key}</span>
                    </TableCell>
                    <TableCell>
                      <span className="font-medium text-[var(--text)]">{product.price} ج.م</span>
                    </TableCell>
                    <TableCell className="text-center">
                      {isOutOfStock ? (
                        <Badge variant="outline" className="border-red-200 bg-red-50 text-red-700">
                          <AlertCircle className="mr-1 h-3 w-3" /> نفذت الكمية
                        </Badge>
                      ) : isLowStock ? (
                        <Badge variant="outline" className="border-orange-200 bg-orange-50 text-orange-700">
                          <AlertTriangle className="mr-1 h-3 w-3" /> منخفض ({product.stock_qty})
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-emerald-700">
                          <CheckCircle2 className="mr-1 h-3 w-3" /> متوفر
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      {isEditing ? (
                        <div className="flex items-center gap-2 justify-center">
                          <Input 
                            type="number" 
                            className="w-20 h-8 text-center border-[var(--border)] bg-[var(--surface)]" 
                            value={editValue} 
                            onChange={(e) => setEditValue(e.target.value)}
                            onKeyDown={(e) => handleKeyDown(e, product.id)}
                            autoFocus
                            disabled={isSaving}
                          />
                          <Button 
                            size="icon" 
                            className="h-8 w-8 bg-emerald-600 hover:bg-emerald-700 text-white" 
                            onClick={() => saveStock(product.id)}
                            disabled={isSaving}
                          >
                            {isSaving ? <div className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" /> : <Save className="h-4 w-4" />}
                          </Button>
                        </div>
                      ) : (
                        <div 
                          className="mx-auto flex w-20 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] py-1.5 text-sm font-semibold transition-colors hover:bg-[var(--pink-tint)] hover:text-[var(--pink-deep)]"
                          onClick={() => startEditing(product.id, product.stock_qty)}
                        >
                          {product.stock_qty}
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
