import { CategoriesView } from "@/views/CategoriesView";
import { languageAlternates, localizedPath } from "@/i18n/routing";

export const revalidate = 60;

export const metadata = {
  title: "Binh Dinh Specialty Categories: Tré & Nem Chả",
  description:
    "Browse Binh Dinh specialties by category: tré, nem chả, chả ram and dried squid. All handmade in a home kitchen in Quy Nhơn and cold-packed. Pick what you need.",
  alternates: {
    canonical: localizedPath("en", "categories"),
    ...languageAlternates("categories"),
  },
};

export default function EnCategoriesPage() {
  return <CategoriesView lang="en" />;
}
