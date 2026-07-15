import { notFound } from "next/navigation";
import { getCategories, getStores, getProductById } from "@/lib/data/queries";
import { ProductFormClient } from "../../new/ProductFormClient";

interface EditProductPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  const { id } = await params;
  const [product, categories, stores] = await Promise.all([
    getProductById(id),
    getCategories(),
    getStores()
  ]);

  if (!product) notFound();

  return (
    <ProductFormClient
      categories={categories}
      stores={stores}
      product={product}
    />
  );
}
