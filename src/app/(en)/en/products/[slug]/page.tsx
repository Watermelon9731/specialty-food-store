import { getProductBySlugService } from "@/server/products/service";
import { ProductDetailView, sanitizeProductDescription } from "@/views/ProductDetailView";
import { isEnIndexable, localizeProduct } from "@/i18n/product";
import { languageAlternates, localizedPath } from "@/i18n/routing";
import type { Metadata } from "next";

export const revalidate = 60;

const FALLBACK_DESCRIPTION =
  "Handmade Binh Dinh specialty from the Tré Bà Liên home kitchen in Quy Nhơn, cold-packed and shipped across Vietnam. Contact us to order or ask about this item.";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlugService(slug);
  if (!product) return { title: "Product not found" };

  const loc = localizeProduct(product, "en");
  const indexable = isEnIndexable(product);
  return {
    title: `${loc.name} | Handmade in Binh Dinh`,
    description: sanitizeProductDescription(loc.description) || FALLBACK_DESCRIPTION,
    alternates: {
      canonical: localizedPath("en", "productDetail", slug),
      // ponytail: hreflang only once an EN name exists; until then the page is noindex with no pair.
      ...(indexable ? languageAlternates("productDetail", slug) : {}),
    },
    ...(indexable ? {} : { robots: { index: false } }),
  };
}

export default async function EnProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return <ProductDetailView lang="en" slug={(await params).slug} />;
}
