import { CategoryGridLux } from "@/components/categories/CategoryCard";
import { Breadcrumb, SectionHead } from "@/components/ui/SectionHead";
import { getCategories } from "@/lib/data/queries";

export default async function CategoriesPage() {
  const categories = await getCategories();

  return (
    <div className="wrap section">
      <Breadcrumb
        items={[
          { label: "الرئيسية", href: "/" },
          { label: "التصنيفات" },
        ]}
      />
      <SectionHead
        eyebrow="كل شيء تحتاجينه"
        title="تسوّقي حسب التصنيف"
        subtitle="من الأزياء إلى العطور — كل تصنيف يجمع أفضل المتاجر المحلية بعناية."
      />
      <CategoryGridLux categories={categories} />
    </div>
  );
}
