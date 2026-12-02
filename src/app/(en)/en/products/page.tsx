import { ProductsView } from "@/views/ProductsView";
import { languageAlternates, localizedPath } from "@/i18n/routing";

export const metadata = {
  title: "Shop Binh Dinh Tré, Nem Chả & Dried Squid",
  description:
    "Shop handmade Binh Dinh tré rơm, tré in jars, nem chả, chả ram and dried squid. Made in a home kitchen in Quy Nhơn, cold-packed. Contact us to order today.",
  alternates: {
    canonical: localizedPath("en", "products"),
    ...languageAlternates("products"),
  },
};

export default function EnProductsPage() {
  return <ProductsView lang="en" />;
}
