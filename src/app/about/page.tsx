import Link from "next/link";
import { Breadcrumb, SectionHead } from "@/components/ui/SectionHead";

export const metadata = {
  title: "من نحن — مول البنات",
  description: "تعرّفي على قصة مول البنات ورؤيتنا في عالم التسوق الفاخر للمرأة",
};

const values = [
  {
    title: "جودة بلا تنازل",
    desc: "نختار المتاجر والمنتجات بعناية لتستمتعي بتجربة تليق بذوقكِ.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 2l2.9 6.3 6.9.8-5.1 4.6 1.4 6.8L12 17l-6.1 3.5 1.4-6.8-5.1-4.6 6.9-.8z" />
      </svg>
    ),
  },
  {
    title: "ثقة وشفافية",
    desc: "أسعار واضحة، توصيل موثوق، ودعم يرافقكِ في كل خطوة.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
  },
  {
    title: "ذوق أنثوي راقٍ",
    desc: "من الأزياء إلى العطور — كل ما يعكس أناقتكِ في مكان واحد.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12.1 20.5c-.2 0-.4-.1-.6-.2C7 17 3.5 13.7 3.5 9.9 3.5 7.2 5.6 5 8.3 5c1.5 0 2.9.7 3.8 1.9C13 5.7 14.4 5 15.9 5c2.7 0 4.8 2.2 4.8 4.9 0 3.8-3.5 7.1-8 10.4-.2.1-.4.2-.6.2z" />
      </svg>
    ),
  },
];

const stats = [
  { value: "+50", label: "متجر محلي" },
  { value: "+2K", label: "منتج مختار" },
  { value: "4.9", label: "تقييم العملاء" },
  { value: "24/7", label: "دعم متواصل" },
];

export default function AboutPage() {
  return (
    <div className="wrap section page-transition-wrapper">
      <Breadcrumb
        items={[
          { label: "الرئيسية", href: "/" },
          { label: "من نحن" },
        ]}
      />
      <SectionHead
        eyebrow="قصتنا"
        title="من نحن"
        subtitle="مول البنات — وجهتكِ الفاخرة للتسوق أونلاين، حيث تلتقي الجودة بالأناقة في تجربة صُنعت لكِ."
      />

      <section className="about-hero">
        <div className="about-hero-copy">
          <h3>فخامة تليق بكِ</h3>
          <p>
            وُلد مول البنات من فكرة بسيطة: أن تجد المرأة المصرية والعربية كل ما تحبّه
            من أزياء، مكياج، عطور، وإكسسوارات — من أفضل المتاجر المحلية — في منصة واحدة
            موثوقة، أنيقة، وسهلة الاستخدام.
          </p>
          <p>
            نؤمن أن التسوق ليس مجرد شراء، بل لحظة ثقة وذوق ومتعة. لذلك نعمل يوميًا على
            جمع علامات تستحقكِ، وتقديم تجربة سلسة من التصفح حتى باب منزلكِ.
          </p>
          <div className="about-hero-actions">
            <Link href="/shop" className="btn btn-primary">
              تسوّقي الآن
            </Link>
            <Link href="/contact" className="btn btn-outline">
              تواصلي معنا
            </Link>
          </div>
        </div>
        <div className="about-hero-visual" aria-hidden>
          <div className="about-blob about-blob-1" />
          <div className="about-blob about-blob-2" />
          <div className="about-mark">مب</div>
        </div>
      </section>

      <section className="about-stats">
        {stats.map((s) => (
          <div key={s.label} className="about-stat">
            <b>{s.value}</b>
            <span>{s.label}</span>
          </div>
        ))}
      </section>

      <section className="about-values">
        <SectionHead
          eyebrow="ما يميزنا"
          title="قيمنا"
          subtitle="ثلاثة مبادئ تقود كل قرار في مول البنات."
        />
        <div className="about-values-grid">
          {values.map((v) => (
            <article key={v.title} className="about-value-card">
              <div className="icon-circle">{v.icon}</div>
              <h4>{v.title}</h4>
              <p>{v.desc}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="about-cta form-card">
        <h3>جاهزة تبدأين رحلتكِ معنا؟</h3>
        <p>اكتشفي أحدث المجموعات من متاجر محلية مختارة بعناية فائقة.</p>
        <Link href="/categories" className="btn btn-dark">
          تصفّحي التصنيفات
        </Link>
      </section>
    </div>
  );
}
