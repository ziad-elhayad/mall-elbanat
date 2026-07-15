import { OrdersClient } from "@/components/orders/OrdersClient";
import { SectionHead } from "@/components/ui/SectionHead";

export default function OrdersPage() {
  return (
    <div className="wrap section page-transition-wrapper">
      <SectionHead
        eyebrow="تتبعي طلباتك"
        title="طلباتي"
        subtitle="عرض جميع طلباتك السابقة وحالتها الحالية"
      />
      <OrdersClient />
    </div>
  );
}
