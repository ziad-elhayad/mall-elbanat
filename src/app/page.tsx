import { CategoryGrid } from "@/components/categories/CategoryCard";
import { Hero } from "@/components/home/Hero";
import { ProductGrid } from "@/components/products/ProductCard";
import { SectionHead } from "@/components/ui/SectionHead";
import {
  getCategories,
  getProducts,
} from "@/lib/data/queries";

export default async function HomePage() {
  const [categories, bestSellers] =
    await Promise.all([
      getCategories(),
      getProducts({ featured: true, limit: 4 }), // Best sellers -> featured
    ]);

  return (
    <>
      <Hero />

      <div className="wrap section">
        <SectionHead
          eyebrow="تسوّقي حسب اهتمامك"
          title="تصنيفات مميزة"
          linkHref="/categories"
          linkLabel="عرض كل التصنيفات"
        />
        <CategoryGrid categories={categories} />
      </div>

      <div className="wrap section">
        <SectionHead
          eyebrow="الأكثر مبيعًا"
          title="الأكثر طلبًا هذا الأسبوع"
          linkHref="/shop"
          linkLabel="تسوقي الكل"
        />
        <ProductGrid products={bestSellers} />
      </div>
    </>
  );
}
