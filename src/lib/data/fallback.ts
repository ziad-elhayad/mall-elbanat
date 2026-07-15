import type {
  Category,
  HeroStat,
  PromoBanner,
  Store,
  Subcategory,
  Testimonial,
} from "@/lib/types/database";

// ── Non-product fallbacks (still used when Supabase is unavailable) ──────────
// Products have NO fallback — they must come from the database.

export const fallbackStores: Store[] = [];

export const fallbackCategories: Category[] = [
  { id: "1", key: "fashion", name_ar: "الأزياء", description_ar: "فساتين، بلايز، بناطيل", gradient_class: "grad-1", icon_key: "fashion", sort_order: 1, created_at: "" },
  { id: "2", key: "cosmetics", name_ar: "مكياج وعناية", description_ar: "سكين كير ومكياج", gradient_class: "grad-3", icon_key: "cosmetics", sort_order: 2, created_at: "" },
  { id: "3", key: "accessories", name_ar: "إكسسوارات", description_ar: "مجوهرات وإضافات أنيقة", gradient_class: "grad-4", icon_key: "accessories", sort_order: 3, created_at: "" },
  { id: "4", key: "perfume", name_ar: "عطور", description_ar: "عطور فرنسية وشرقية", gradient_class: "grad-6", icon_key: "perfume", sort_order: 4, created_at: "" },
  { id: "5", key: "shoes", name_ar: "أحذية", description_ar: "كعوب وفلات شيك", gradient_class: "grad-5", icon_key: "shoes", sort_order: 5, created_at: "" },
  { id: "6", key: "bags", name_ar: "حقائب", description_ar: "حقائب يد ومناسبات", gradient_class: "grad-2", icon_key: "bags", sort_order: 6, created_at: "" },
];

export const fallbackSubcategories: Subcategory[] = [
  ...["بناطيل", "قمصان", "فساتين", "تنانير", "بليزر", "جاكيتات", "تيشيرتات", "هوديز"].map(
    (name, i) => ({
      id: `f-${i}`,
      category_key: "fashion",
      name_ar: name,
      product_count: 0,
      sort_order: i,
    })
  ),
  ...["العناية بالبشرة", "مكياج", "العناية بالشعر", "العناية بالجسم"].map(
    (name, i) => ({
      id: `c-${i}`,
      category_key: "cosmetics",
      name_ar: name,
      product_count: 0,
      sort_order: i,
    })
  ),
];

export const fallbackTestimonials: Testimonial[] = [
  { id: "1", customer_name: "ندى محمود", text_ar: "تجربة تسوّق راقية فعلاً، جودة المنتجات فاقت توقعاتي والتغليف كان أنيق جدًا.", sort_order: 1 },
  { id: "2", customer_name: "مريم خالد", text_ar: "أخيرًا منصة تجمع أفضل المتاجر المصرية في مكان واحد وبثقة. التوصيل كان سريع جدًا.", sort_order: 2 },
  { id: "3", customer_name: "ياسمين علي", text_ar: "واجهة سهلة الاستخدام وتصميم جميل يخليكِ تحسي إنك بتتسوقي من مكان فاخر.", sort_order: 3 },
];

export const fallbackHeroStats: HeroStat[] = [
  { id: "1", value: "+180", label_ar: "متجر موثوق", sort_order: 1 },
  { id: "2", value: "+40k", label_ar: "عميلة راضية", sort_order: 2 },
  { id: "3", value: "4.9", label_ar: "تقييم عام", sort_order: 3 },
];

export const fallbackPromo: PromoBanner = {
  id: "1",
  title_ar: "خصم 30% على كل مستلزمات العروس",
  description_ar: "تشكيلة محدودة من أفضل متاجرنا — فساتين، مكياج ثابت، وإكسسوارات لؤلؤية. العرض حتى نهاية الشهر.",
  cta_link: "/shop",
  is_active: true,
};
