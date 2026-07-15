import { Suspense } from "react";
import { ShopPageClient } from "@/components/shop/ShopPageClient";
import { getProducts, getSubcategories } from "@/lib/data/queries";

interface ShopPageProps {
  searchParams: Promise<{ category?: string; type?: string }>;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams;
  const shopType = params.category ?? params.type ?? "fashion";
  const otherType = shopType === "cosmetics" ? "fashion" : "cosmetics";

  const [products, activeSubs, otherSubs] = await Promise.all([
    getProducts({ categoryKey: shopType }),
    getSubcategories(shopType),
    getSubcategories(otherType),
  ]);

  const subcategoriesFashion = shopType === "fashion" ? activeSubs : otherSubs;
  const subcategoriesCosmetics = shopType === "cosmetics" ? activeSubs : otherSubs;

  return (
    <Suspense fallback={<div className="wrap section"><div className="loading-spinner" /></div>}>
      <ShopPageClient
        products={products}
        subcategoriesFashion={subcategoriesFashion}
        subcategoriesCosmetics={subcategoriesCosmetics}
        productCount={products.length}
        initialType={shopType}
      />
    </Suspense>
  );
}
