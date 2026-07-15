import Link from "next/link";
import { SafeImage } from "@/components/ui/SafeImage";
import type { Category } from "@/lib/types/database";

const CATEGORY_IMAGES: Record<string, string> = {
  fashion: "/images/categories/fashion.jpg",
  accessories: "/images/categories/accessories.jpg",
  cosmetics: "/images/categories/cosmetics.jpg",
  shoes: "/images/categories/shoes.jpg",
  bags: "/images/categories/bags.jpg",
  perfume: "/images/categories/perfumes.jpg",
};

function resolveCategoryImage(category: Category) {
  return category.image_url || CATEGORY_IMAGES[category.key] || CATEGORY_IMAGES.fashion;
}

export function CategoryCard({ category }: { category: Category }) {
  const imageUrl = resolveCategoryImage(category);

  return (
    <Link href={`/shop?category=${category.key}`} className="cat-card-link">
      <div className="cat-card">
        <div className="cat-card-image">
          <SafeImage
            src={imageUrl}
            alt={category.name_ar}
            className="cat-card-img"
            sizes="(max-width: 640px) 50vw, 180px"
          />
          <div className="cat-card-overlay" />
        </div>
        <div className="cat-card-content">
          <h3>{category.name_ar}</h3>
          <p>{category.description_ar}</p>
          <span className="cat-card-arrow">→</span>
        </div>
      </div>
    </Link>
  );
}

export function CategoryGrid({ categories }: { categories: Category[] }) {
  return (
    <div className="cat-grid">
      {categories.map((category) => (
        <CategoryCard key={category.id} category={category} />
      ))}
    </div>
  );
}

export function CategoryCardLux({ category }: { category: Category }) {
  const imageUrl = resolveCategoryImage(category);

  return (
    <Link
      href={`/shop?category=${category.key}`}
      className={`cat-card-lux ${category.gradient_class}`}
    >
      <SafeImage
        src={imageUrl}
        alt={category.name_ar}
        className="cat-card-lux-bg"
        sizes="(max-width: 768px) 50vw, 33vw"
      />
      <div className="arrow">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
          <path d="M7 17L17 7M7 7h10v10" />
        </svg>
      </div>
      <div className="content">
        <h3>{category.name_ar}</h3>
        <span>{category.description_ar}</span>
      </div>
    </Link>
  );
}

export function CategoryGridLux({ categories }: { categories: Category[] }) {
  return (
    <div className="cat-grid-lux">
      {categories.map((category) => (
        <CategoryCardLux key={category.id} category={category} />
      ))}
    </div>
  );
}
