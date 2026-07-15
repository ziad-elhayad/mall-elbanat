import Link from "next/link";
import { Breadcrumb, SectionHead } from "@/components/ui/SectionHead";
import { ContactForm } from "@/components/contact/ContactForm";

export const metadata = {
  title: "تواصل معنا — مول البنات",
  description: "تواصلي مع فريق مول البنات للاستفسارات، الدعم، أو الشراكات",
};

const contactDetails = [
  {
    label: "البريد الإلكتروني",
    value: "hello@molelbanat.com",
    href: "mailto:hello@molelbanat.com",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M4 6h16v12H4z" />
        <path d="M4 7l8 6 8-6" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    label: "الهاتف / واتساب",
    value: "0100 000 0000",
    href: "tel:+201000000000",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M22 16.92v3a2 2 0 01-2.18 2 19.8 19.8 0 01-8.63-3.07 19.5 19.5 0 01-6-6A19.8 19.8 0 012.12 4.18 2 2 0 014.11 2h3a2 2 0 012 1.72c.13.96.35 1.9.67 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.91.32 1.85.54 2.81.67A2 2 0 0122 16.92z" />
      </svg>
    ),
  },
  {
    label: "العنوان",
    value: "الإسكندرية، مصر",
    href: null,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 21s-7-6-7-11a7 7 0 1114 0c0 5-7 11-7 11z" />
        <circle cx="12" cy="10" r="2.5" />
      </svg>
    ),
  },
  {
    label: "ساعات العمل",
    value: "يومياً 10ص – 10م",
    href: null,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </svg>
    ),
  },
];

export default function ContactPage() {
  return (
    <div className="wrap section page-transition-wrapper">
      <Breadcrumb
        items={[
          { label: "الرئيسية", href: "/" },
          { label: "تواصل معنا" },
        ]}
      />
      <SectionHead
        eyebrow="نحن هنا لأجلكِ"
        title="تواصل معنا"
        subtitle="لديكِ استفسار عن طلب، شحن، أو شراكة؟ فريق مول البنات سعيد بمساعدتكِ."
      />

      <div className="contact-layout">
        <aside className="contact-aside">
          {contactDetails.map((item) => (
            <div key={item.label} className="contact-info-card">
              <div className="contact-info-icon">{item.icon}</div>
              <div>
                <span className="contact-info-label">{item.label}</span>
                {item.href ? (
                  <a href={item.href} className="contact-info-value">
                    {item.value}
                  </a>
                ) : (
                  <b className="contact-info-value">{item.value}</b>
                )}
              </div>
            </div>
          ))}

          <div className="contact-aside-note">
            <p>
              يمكنكِ أيضاً متابعة طلبكِ من صفحة{" "}
              <Link href="/orders">طلباتي</Link> أو الاطلاع على{" "}
              <Link href="/about">قصتنا</Link>.
            </p>
          </div>
        </aside>

        <ContactForm />
      </div>
    </div>
  );
}
