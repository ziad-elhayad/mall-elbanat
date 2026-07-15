import { notFound } from "next/navigation";
import { ProductCard } from "@/components/products/ProductCard";
import { SectionHead } from "@/components/ui/SectionHead";
import { getProducts } from "@/lib/data/queries";

export default async function DesignSystemPage() {
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_DESIGN_SYSTEM !== "true") {
    notFound();
  }

  const sampleProducts = await getProducts({ limit: 3 });

  return (
    <div className="wrap section">
      <SectionHead
        eyebrow="للمطورين والمصممين"
        title="نظام التصميم — مول البنات"
        subtitle="لوحة الألوان، الطباعة، والمكونات الأساسية المستخدمة عبر كل شاشات المنصة."
      />

      <div className="ds-block">
        <h3 className="ds-title">نظام الألوان</h3>
        <div className="swatch-grid">
          {[
            { name: "Primary Pink", hex: "#F4B6C2" },
            { name: "Pink Deep", hex: "#E491A2" },
            { name: "Ink", hex: "#1F1F1F" },
            { name: "Gold", hex: "#C9A227" },
            { name: "Pink Tint", hex: "#FDF1F3" },
          ].map((c) => (
            <div key={c.hex} className="color-tile">
              <div className="color-fill" style={{ background: c.hex }} />
              <div className="color-meta">
                <b>{c.name}</b>
                <span>{c.hex}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="ds-block">
        <h3 className="ds-title">بطاقة منتج</h3>
        <div className="product-grid" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))", maxWidth: 760 }}>
          {sampleProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
}
