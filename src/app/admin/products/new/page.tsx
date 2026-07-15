import { getCategories, getStores } from "@/lib/data/queries";
import { ProductFormClient } from "./ProductFormClient";

export default async function NewProductPage() {
  const categories = await getCategories();
  const stores = await getStores();

  return (
    <ProductFormClient categories={categories} stores={stores} />
  );
}
