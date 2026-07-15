import Link from "next/link";
import { HeroStats } from "@/components/home/HeroStats";
import { SafeImage } from "@/components/ui/SafeImage";

export function Hero() {
  return (
    <div className="wrap hero">
      <div className="hero-grid">
        <div className="hero-content">
          <div className="eyebrow">مرحبًا بكِ في مول البنات</div>
          <h1 className="hero-headline">
            فخامة تُشترى
            <br />
            <span>بثقة تُعاش.</span>
          </h1>
          <p className="hero-sub">
            أفضل المتاجر المحلية تحت سقف واحد. أزياء، مكياج، إكسسوارات، عطور،
            أحذية وحقائب — تجربة تسوّق راقية صُممت لكِ أنتِ.
          </p>
          <div className="hero-actions">
            <Link href="/categories" className="btn btn-primary">
              تسوقي منتجاتنا
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            <Link href="/shop?type=fashion" className="btn btn-outline">
              استكشفي الأزياء
            </Link>
          </div>
          <HeroStats />
        </div>
        <div className="hero-visual">
          <div className="ph-block grad-1" style={{ top: 0, left: 0 }}>
            <SafeImage
              src="/images/season-look.jpg"
              alt="إطلالة الموسم"
              className="ph-image"
              sizes="(max-width: 768px) 80vw, 40vw"
              priority
            />
            <span className="ph-tag">إطلالة الموسم</span>
          </div>
          <div className="ph-block grad-4">
            <SafeImage
              src="/images/perfumes.jpg"
              alt="عطور فاخرة"
              className="ph-image"
              sizes="(max-width: 768px) 45vw, 25vw"
              priority
            />
            <span className="ph-tag">عطور فاخرة</span>
          </div>
          <div className="ph-block grad-3">
            <SafeImage
              src="/images/accessories.jpg"
              alt="إكسسوارات"
              className="ph-image"
              sizes="(max-width: 768px) 40vw, 22vw"
            />
            <span className="ph-tag">إكسسوارات</span>
          </div>
          <div
            className="deco-ring"
            style={{ width: 140, height: 140, top: -30, right: "20%" }}
          />
        </div>
      </div>
    </div>
  );
}
