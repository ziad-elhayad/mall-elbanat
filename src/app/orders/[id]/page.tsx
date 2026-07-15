import { OrderDetailsClient } from "@/components/orders/OrderDetailsClient";
import { Breadcrumb } from "@/components/ui/SectionHead";

export default async function OrderDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  return (
    <div className="wrap section page-transition-wrapper">
      <Breadcrumb
        items={[
          { label: "الرئيسية", href: "/" },
          { label: "طلباتي", href: "/orders" },
          { label: "تفاصيل الطلب" },
        ]}
      />
      <OrderDetailsClient orderId={id} />
    </div>
  );
}
