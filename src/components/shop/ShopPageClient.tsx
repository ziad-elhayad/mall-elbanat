"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { ProductGrid } from "@/components/products/ProductCard";
import { Breadcrumb } from "@/components/ui/SectionHead";
import type { ProductWithStore, Subcategory } from "@/lib/types/database";

interface ShopPageClientProps {
  products: ProductWithStore[];
  subcategoriesFashion: Subcategory[];
  subcategoriesCosmetics: Subcategory[];
  productCount: number;
  initialType: string;
}

export function ShopPageClient({
  products,
  subcategoriesFashion,
  subcategoriesCosmetics,
  productCount,
  initialType,
}: ShopPageClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const shopCat =
    searchParams.get("category") ?? searchParams.get("type") ?? initialType;

  const switchShopCat = useCallback(
    (cat: string) => {
      router.push(`/shop?type=${cat}`);
    },
    [router]
  );

  const subcats =
    shopCat === "cosmetics" ? subcategoriesCosmetics : subcategoriesFashion;
  const crumbLabel =
    shopCat === "cosmetics" ? "المكياج والعناية" : "الأزياء";

  return (
    <div className="wrap section">
      <Breadcrumb
        items={[
          { label: "الرئيسية", href: "/" },
          { label: "التصنيفات", href: "/categories" },
          { label: crumbLabel },
        ]}
      />

      <div className="chip-row">
        <button
          className={`chip${shopCat === "fashion" ? " active" : ""}`}
          onClick={() => switchShopCat("fashion")}
        >
          👗 الأزياء
        </button>
        <button
          className={`chip${shopCat === "cosmetics" ? " active" : ""}`}
          onClick={() => switchShopCat("cosmetics")}
        >
          💄 المكياج والعناية
        </button>
      </div>

      <div className="shop-layout">
        <aside className="filter-sidebar" id="filterSidebar">
          <div className="filter-box">
            <h4>التصنيفات الفرعية</h4>
            <div id="subcatList">
              {subcats.map((s, i) => (
                <div
                  key={s.id}
                  className={`filter-item${i === 0 ? " active" : ""}`}
                >
                  {s.name_ar}
                  <span className="count">{s.product_count}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="filter-box">
            <h4>نطاق السعر (ج.م)</h4>
            <div className="range-track">
              <div className="range-fill" />
              <div className="range-thumb a" />
              <div className="range-thumb b" />
            </div>
            <div className="range-vals">
              <span>150</span>
              <span>2,400</span>
            </div>
          </div>
          {shopCat === "fashion" && (
            <>
              <div className="filter-box" id="colorFilterBox">
                <h4>اللون</h4>
                <div className="swatch-row">
                  {["#1F1F1F", "#F4B6C2", "#C9A227", "#EFE7E0", "#8A2432", "#4A5A45"].map(
                    (color, i) => (
                      <span
                        key={color}
                        className={`swatch${i === 0 ? " selected" : ""}`}
                        style={{ background: color }}
                      />
                    )
                  )}
                </div>
              </div>
              <div className="filter-box" id="sizeFilterBox">
                <h4>المقاس</h4>
                <div className="size-row">
                  {["XS", "S", "M", "L", "XL"].map((size, i) => (
                    <span
                      key={size}
                      className={`size-pill${size === "S" ? " selected" : ""}`}
                    >
                      {size}
                    </span>
                  ))}
                </div>
              </div>
            </>
          )}
          <div className="filter-box">
            <h4>الماركة</h4>
            <label className="check-row">
              <input type="checkbox" defaultChecked /> لمسة
            </label>
            <label className="check-row">
              <input type="checkbox" /> أناقتي
            </label>
            <label className="check-row">
              <input type="checkbox" defaultChecked /> روز بوتيك
            </label>
            <label className="check-row">
              <input type="checkbox" /> نور ستايل
            </label>
          </div>
          <div className="filter-box">
            <h4>التقييم</h4>
            <div className="rating-row">
              {Array.from({ length: 4 }).map((_, i) => (
                <svg key={i} viewBox="0 0 24 24">
                  <path d="M12 2l2.9 6.3 6.9.8-5.1 4.6 1.4 6.8L12 17l-6.1 3.5 1.4-6.8-5.1-4.6 6.9-.8z" />
                </svg>
              ))}
              <span>فأعلى (120)</span>
            </div>
          </div>
        </aside>

        <div>
          <div className="shop-toolbar">
            <button className="btn btn-outline btn-sm filter-drawer-btn">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 6h16M7 12h10M10 18h4" />
              </svg>
              الفلاتر
            </button>
            <span className="result-count">
              <b>{productCount || products.length}</b> منتج متاح
            </span>
            <div className="toolbar-actions">
              <select className="select-box" defaultValue="">
                <option>الأحدث</option>
                <option>السعر: من الأقل للأعلى</option>
                <option>السعر: من الأعلى للأقل</option>
                <option>الأعلى تقييمًا</option>
              </select>
            </div>
          </div>
          <ProductGrid products={products} />
          <div className="pagination">
            <span className="page-num active">1</span>
            <span className="page-num">2</span>
            <span className="page-num">3</span>
            <span className="page-num">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 6l6 6-6 6" />
              </svg>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
