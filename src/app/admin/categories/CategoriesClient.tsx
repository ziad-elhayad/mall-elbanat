"use client";

import { useState, useTransition } from "react";
import { Plus, Search, MoreHorizontal, Pencil, Trash2, Tags, Image as ImageIcon } from "lucide-react";
import type { Category } from "@/lib/types/database";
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
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

interface CategoriesClientProps {
  initialCategories: Category[];
  productCounts: Record<string, number>;
}

export function CategoriesClient({ initialCategories, productCounts }: CategoriesClientProps) {
  const router = useRouter();
  const [categories, setCategories] = useState(initialCategories);
  const [searchQuery, setSearchQuery] = useState("");
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");
  
  const [imageUrl, setImageUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const filteredCategories = categories.filter((c) =>
    c.name_ar.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.key.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleOpenDialog = (category?: Category) => {
    setError("");
    if (category) {
      setEditingCategory(category);
      setImageUrl(category.image_url || "");
    } else {
      setEditingCategory(null);
      setImageUrl("");
    }
    setIsDialogOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const supabase = createClient();
    if (!supabase) return;

    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `category-images/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(filePath, file);

    if (!uploadError) {
      const { data } = supabase.storage.from('product-images').getPublicUrl(filePath);
      setImageUrl(data.publicUrl);
    } else {
      setError("فشل رفع الصورة: " + uploadError.message);
    }
    
    setIsUploading(false);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    
    const formData = new FormData(e.currentTarget);
    const name_ar = formData.get("name_ar") as string;
    const key = formData.get("key") as string;
    const description_ar = formData.get("description_ar") as string;
    const sort_order = parseInt(formData.get("sort_order") as string, 10);

    const categoryData = {
      name_ar,
      key,
      description_ar,
      sort_order,
      image_url: imageUrl,
      gradient_class: editingCategory?.gradient_class || "grad-1",
      icon_key: editingCategory?.icon_key || "default",
    };

    startTransition(async () => {
      const supabase = createClient();
      if (!supabase) return;

      if (editingCategory) {
        const { error: updateError } = await supabase
          .from("categories")
          .update(categoryData)
          .eq("id", editingCategory.id);
        
        if (updateError) {
          setError(updateError.message);
          return;
        }
      } else {
        const { error: insertError } = await supabase
          .from("categories")
          .insert(categoryData);

        if (insertError) {
          setError(insertError.message);
          return;
        }
      }

      setIsDialogOpen(false);
      router.refresh();
      // Optimistically update list after a small delay to let refresh kick in, or just rely on server state.
      // But we are using a combination here, let's just reload the page basically to ensure sync.
      window.location.reload(); 
    });
  };

  const handleDelete = async (category: Category) => {
    const count = productCounts[category.key] || 0;
    
    if (count > 0) {
      alert(`لا يمكن حذف هذا القسم لاحتوائه على ${count} منتج. قم بنقل أو حذف المنتجات أولاً.`);
      return;
    }

    if (!confirm(`هل أنت متأكد من حذف قسم "${category.name_ar}"؟`)) return;

    const supabase = createClient();
    if (!supabase) return;

    setCategories(categories.filter(c => c.id !== category.id));

    const { error } = await supabase
      .from("categories")
      .delete()
      .eq("id", category.id);

    if (error) {
      console.error("Failed to delete category:", error);
      alert("حدث خطأ أثناء الحذف");
      window.location.reload();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]" style={{ fontFamily: "var(--font-display)" }}>الأقسام</h1>
          <p className="text-sm text-[var(--text-muted)]">
            إدارة أقسام المتجر وتصنيفات المنتجات.
          </p>
        </div>
        <Button className="bg-[var(--pink)] text-[var(--ink)] hover:bg-[var(--pink-deep)] shadow-sm hover:shadow-md transition-all rounded-[var(--radius-full)]" onClick={() => handleOpenDialog()}>
          <Plus className="ml-2 h-4 w-4" />
          إضافة قسم
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <Input
            placeholder="ابحث عن قسم..."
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
              <TableHead className="w-[80px] text-center">صورة</TableHead>
              <TableHead className="text-right">القسم</TableHead>
              <TableHead className="text-right">المعرف (Key)</TableHead>
              <TableHead className="text-center">عدد المنتجات</TableHead>
              <TableHead className="text-center">الترتيب</TableHead>
              <TableHead className="w-[70px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredCategories.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-slate-500">
                  لم يتم العثور على أقسام.
                </TableCell>
              </TableRow>
            ) : (
              filteredCategories.map((category) => {
                const count = productCounts[category.key] || 0;
                return (
                  <TableRow key={category.id}>
                    <TableCell>
                      <div className="mx-auto flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-sm)] bg-[var(--surface-2)] text-[var(--text-muted)] border border-[var(--border)]">
                        {category.image_url ? (
                          <img src={category.image_url} alt={category.name_ar} className="h-full w-full object-cover" />
                        ) : (
                          <Tags className="h-5 w-5" />
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium text-[var(--text)]">{category.name_ar}</span>
                        <span className="text-xs text-[var(--text-muted)] truncate max-w-[200px]">{category.description_ar}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <code className="rounded bg-[var(--surface-2)] px-2 py-1 text-xs text-[var(--text-muted)] border border-[var(--border)]">
                        {category.key}
                      </code>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className={`inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-medium ${count > 0 ? 'bg-[var(--pink-tint)] text-[var(--pink-deep)] border border-[var(--pink-tint-2)]' : 'bg-[var(--surface-2)] text-[var(--text-muted)] border border-[var(--border)]'}`}>
                        {count} منتج
                      </span>
                    </TableCell>
                    <TableCell className="text-center text-[var(--text-muted)]">
                      {category.sort_order}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger render={<button type="button" />} className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] hover:bg-[var(--surface-2)] text-[var(--text-muted)] transition-colors outline-none focus:ring-2 focus:ring-[var(--pink-tint)]">
                          <MoreHorizontal className="h-4 w-4" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-[160px]">
                          <DropdownMenuLabel>الإجراءات</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => handleOpenDialog(category)}>
                            <Pencil className="ml-2 h-4 w-4" /> تعديل القسم
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            className="text-red-600 focus:bg-red-50 focus:text-red-600"
                            onClick={() => handleDelete(category)}
                            disabled={count > 0}
                          >
                            <Trash2 className="ml-2 h-4 w-4" /> حذف القسم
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
              <DialogTitle>{editingCategory ? "تعديل قسم" : "إضافة قسم جديد"}</DialogTitle>
              <DialogDescription>
                {editingCategory ? "قم بتعديل بيانات القسم." : "أدخل بيانات القسم الجديد ثم اضغط حفظ."}
              </DialogDescription>
            </DialogHeader>
            
            {error && (
              <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                {error}
              </div>
            )}

            <div className="grid gap-4 py-4">
              <div className="flex flex-col items-center justify-center gap-3">
                <div className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-slate-300 bg-slate-50">
                  {imageUrl ? (
                    <img src={imageUrl} alt="Preview" className="h-full w-full object-cover" />
                  ) : (
                    <ImageIcon className="h-8 w-8 text-slate-300" />
                  )}
                  {isUploading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-white/60">
                      <div className="h-5 w-5 animate-spin rounded-full border-2 border-pink-500 border-t-transparent" />
                    </div>
                  )}
                </div>
                <label className="cursor-pointer text-sm font-medium text-pink-600 hover:text-pink-700">
                  <span>رفع صورة للقسم</span>
                  <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} disabled={isUploading} />
                </label>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">الاسم <span className="text-red-500">*</span></label>
                <Input name="name_ar" required defaultValue={editingCategory?.name_ar} placeholder="مثال: فساتين" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">المعرف (Key - بالإنجليزي فقط) <span className="text-red-500">*</span></label>
                <Input name="key" required defaultValue={editingCategory?.key} placeholder="مثال: dresses" readOnly={!!editingCategory} className={editingCategory ? "bg-slate-50 text-slate-500" : ""} />
                {editingCategory && <p className="text-xs text-slate-500">لا يمكن تعديل المعرف بعد إنشاء القسم.</p>}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">الوصف</label>
                <Input name="description_ar" defaultValue={editingCategory?.description_ar} placeholder="وصف قصير للقسم..." />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">الترتيب</label>
                <Input name="sort_order" type="number" required defaultValue={editingCategory?.sort_order ?? 0} />
              </div>
            </div>
            
            <DialogFooter>
              <Button type="button" variant="outline" className="border-[var(--border)] text-[var(--text)] hover:text-[var(--pink-deep)]" onClick={() => setIsDialogOpen(false)}>إلغاء</Button>
              <Button type="submit" disabled={isPending || isUploading} className="bg-[var(--pink)] text-[var(--ink)] hover:bg-[var(--pink-deep)] shadow-sm">
                {isPending ? "جاري الحفظ..." : "حفظ التغييرات"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
