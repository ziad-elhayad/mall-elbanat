import { getAdminProducts, getCategories } from "@/lib/data/queries";
import { ProductsClient } from "./ProductsClient";

export default async function AdminProductsPage() {
  const products = await getAdminProducts();
  const categories = await getCategories();

  return <ProductsClient initialProducts={products} categories={categories} />;
}
