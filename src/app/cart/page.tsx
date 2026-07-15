import { CartPageClient } from "@/components/cart/CartPageClient";
import { SectionHead } from "@/components/ui/SectionHead";

export default function CartPage() {
  return (
    <div className="wrap section page-transition-wrapper">
      <SectionHead eyebrow="قبل الدفع" title="سلة التسوق" />
      <CartPageClient />
    </div>
  );
}
