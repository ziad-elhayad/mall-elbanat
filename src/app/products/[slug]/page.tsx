import { notFound } from "next/navigation";
import { ProductDetailsClient } from "@/components/products/ProductDetailsClient";
import { ProductGrid } from "@/components/products/ProductCard";
import { Breadcrumb, SectionHead } from "@/components/ui/SectionHead";
import { getProductBySlugOrId, getRelatedProducts } from "@/lib/data/queries";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlugOrId(slug);

  if (!product) {
    notFound();
  }

  const related = await getRelatedProducts(
    product.id,
    product.category_key,
    4
  );

  return (
    <div className="wrap section page-transition-wrapper">
      <Breadcrumb
        items={[
          { label: "الرئيسية", href: "/" },
          { label: "الأزياء", href: "/shop" },
          { label: product.name_ar },
        ]}
      />

      <ProductDetailsClient product={product} />

      <div className="section-head" style={{ marginTop: 70 }}>
        <div>
          <div className="eyebrow">أكملي إطلالتك</div>
          <h2 className="section-title">
            <span className="ribbon">منتجات ذات صلة</span>
          </h2>
        </div>
      </div>
      <ProductGrid products={related} />
    </div>
  );
}
