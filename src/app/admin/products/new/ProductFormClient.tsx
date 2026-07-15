"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Upload, X, Save } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Category, ProductWithStore, Store } from "@/lib/types/database";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

interface ProductFormClientProps {
  categories: Category[];
  stores: Store[];
  product?: ProductWithStore;
}

export function ProductFormClient({ categories, stores, product }: ProductFormClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [images, setImages] = useState<string[]>(product?.images || []);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    const supabase = createClient();
    if (!supabase) return;

    const newImageUrls: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `product-images/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(filePath, file);

      if (!uploadError) {
        const { data } = supabase.storage.from('product-images').getPublicUrl(filePath);
        newImageUrls.push(data.publicUrl);
      }
    }

    setImages([...images, ...newImageUrls]);
    setIsUploading(false);
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setIsSaving(true);

    const formData = new FormData(e.currentTarget);
    const name = formData.get("name_ar") as string;
    const category_key = formData.get("category_key") as string;
    const price = parseFloat(formData.get("price") as string);
    const discount_price_raw = formData.get("discount_price") as string;
    const discount_price = discount_price_raw ? parseFloat(discount_price_raw) : null;
    const stock_qty = parseInt(formData.get("stock_qty") as string, 10);
    const description = formData.get("description") as string;
    const brand = formData.get("brand") as string;
    const store_id = formData.get("store_id") as string;

    const supabase = createClient();
    if (!supabase) {
      setError("فشل الاتصال بقاعدة البيانات");
      setIsSaving(false);
      return;
    }

    const productData = {
      name_ar: name,
      category_key,
      price,
      discount_price,
      stock_qty,
      description,
      brand,
      images,
      store_id: store_id || null,
    };

    if (product) {
      const { error: updateError } = await supabase
        .from("products")
        .update(productData)
        .eq("id", product.id);

      if (updateError) {
        console.error("Update error:", updateError);
        setError(`فشل التحديث: ${updateError.message}`);
        setIsSaving(false);
        return;
      }
    } else {
      const slug = `${name.toLowerCase().replace(/\s+/g, '-')}-${Math.random().toString(36).substring(7)}`;
      const { error: insertError } = await supabase.from("products").insert({
        ...productData,
        slug,
        status: "active",
        rating: 5.0,
        gradient_class: "grad-1",
        shop_type: "fashion"
      });

      if (insertError) {
        console.error("Insert error:", insertError);
        setError(`فشل الإضافة: ${insertError.message}`);
        setIsSaving(false);
        return;
      }
    }

    // Navigate back — hard reload to guarantee fresh data from server
    window.location.href = "/admin/products";
  };


  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/products">
          <Button variant="outline" size="icon" className="h-8 w-8">
            <ChevronLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {product ? "????? ??????" : "إضافة منتج جديد"}
          </h1>
          <p className="text-sm text-slate-500">
            {product ? "????? ?????? ?????? ?????? ?????? ???????." : "قم بإدخال بيانات المنتج الجديد، يمكنك إضافة صور ومخزون."}
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          
          <div className="space-y-6 md:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>???????? ????????</CardTitle>
                <CardDescription>??? ?????? والوصف.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">??? ?????? <span className="text-red-500">*</span></label>
                  <Input name="name_ar" required defaultValue={product?.name_ar} placeholder="مثال: فستان سهرة أحمر" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">الوصف</label>
                  <textarea 
                    name="description" 
                    defaultValue={product?.description || ""}
                    className="flex min-h-[120px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                    placeholder="اكتب وصفاً دقيقاً للمنتج..."
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>??????? ????????</CardTitle>
                <CardDescription>حدد السعر والكمية المتاحة في المخزن.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">????? (?.?) <span className="text-red-500">*</span></label>
                    <Input name="price" type="number" step="0.01" required defaultValue={product?.price} placeholder="0.00" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">سعر التخفيض (اختياري)</label>
                    <Input name="discount_price" type="number" step="0.01" defaultValue={product?.discount_price || ""} placeholder="0.00" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">الكمية في المخزن <span className="text-red-500">*</span></label>
                    <Input name="stock_qty" type="number" required defaultValue={product?.stock_qty ?? 10} placeholder="0" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">??????? (???????)</label>
                    <Input name="brand" defaultValue={product?.brand || ""} placeholder="??? ???????" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>??? ??????</CardTitle>
                <CardDescription>ارفع صورة أو أكثر للمنتج.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  {images.map((img, i) => (
                    <div key={i} className="group relative aspect-square overflow-hidden rounded-md border border-slate-200">
                      <img src={img} alt="Product" className="h-full w-full object-cover" />
                      <button 
                        type="button"
                        onClick={() => removeImage(i)}
                        className="absolute right-1 top-1 hidden rounded-full bg-red-500 p-1 text-white opacity-0 transition-opacity group-hover:block group-hover:opacity-100"
                      >
                        <X className="h-3 w-3" />
                      </button>
                      {i === 0 && (
                        <Badge className="absolute bottom-1 right-1 text-[10px] pointer-events-none">??????</Badge>
                      )}
                    </div>
                  ))}
                  
                  {images.length < 4 && (
                    <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-slate-200 bg-slate-50 transition-colors hover:bg-slate-100">
                      {isUploading ? (
                        <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-400 border-t-transparent" />
                      ) : (
                        <Upload className="h-6 w-6 text-slate-400" />
                      )}
                      <span className="mt-2 text-xs font-medium text-slate-500">رفع صورة</span>
                      <input type="file" className="hidden" accept="image/*" multiple onChange={handleImageUpload} disabled={isUploading} />
                    </label>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>التصنيف</CardTitle>
                <CardDescription>???? ????? ???????.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">????? <span className="text-red-500">*</span></label>
                  <Select name="category_key" required defaultValue={product?.category_key || categories[0]?.key}>
                    <SelectTrigger>
                      <SelectValue placeholder="???? ?????..." />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(c => (
                        <SelectItem key={c.key} value={c.key}>{c.name_ar}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                {stores && stores.length > 0 && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">?????? (???????)</label>
                    <Select name="store_id" defaultValue={product?.store_id || ""}>
                      <SelectTrigger>
                        <SelectValue placeholder="???? ????" />
                      </SelectTrigger>
                      <SelectContent>
                        {stores.map(s => (
                          <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
          
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-200 pt-6">
          <Link href="/admin/products">
            <Button type="button" variant="outline">?????</Button>
          </Link>
          <Button type="submit" disabled={isPending || isUploading} className="bg-pink-600 hover:bg-pink-700">
            {isPending ? "جاري الحفظ..." : <><Save className="ml-2 h-4 w-4" /> حفظ المنتج</>}
          </Button>
        </div>
      </form>
    </div>
  );
}
