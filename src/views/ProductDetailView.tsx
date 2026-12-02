import {
  getProductBySlugService,
  getRelatedProductsByCategoryService,
} from "@/server/products/service";
import { notFound } from "next/navigation";
import { ProductActions } from "@/app/(vi)/products/[slug]/ProductActions";
import { MapPin, ChefHat, ShieldCheck, Clock, Bookmark } from "lucide-react";
import Link from "next/link";
import { ProductGrid } from "@/components/product/ProductGrid";
import { ProductGallery } from "@/app/(vi)/products/[slug]/ProductGallery";
import { getDictionary } from "@/i18n";
import { localizeProduct, localizeCategoryName } from "@/i18n/product";
import { fmt, unitLabel } from "@/i18n/units";
import { localizedPath, type Lang } from "@/i18n/routing";

const SAFFRON_PLACEHOLDER_TEXT = "High quality saffron for culinary use.";

function formatVND(amount: number, lang: Lang) {
  return new Intl.NumberFormat(lang === "en" ? "en-US" : "vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);
}

export function sanitizeProductDescription(description?: string | null) {
  if (!description) return "";
  return description.replace(new RegExp(SAFFRON_PLACEHOLDER_TEXT, "gi"), "").trim();
}

export async function ProductDetailView({ lang, slug }: { lang: Lang; slug: string }) {
  const t = getDictionary(lang).product;
  const product = await getProductBySlugService(slug);
  if (!product) notFound();
  const loc = localizeProduct(product, lang);
  const unit = unitLabel(lang, product.unitType);
  const categoryName = product.ProductCategory?.[0]?.Category
    ? localizeCategoryName(product.ProductCategory[0].Category, lang)
    : undefined;
  const cleanDesc = sanitizeProductDescription(loc.description);
  const isMarketPrice =
    Boolean(product.isMarketPrice) || Number(product.pricePerUnit) < 1000;
  const descriptionText =
    cleanDesc ||
    (lang === "vi"
      ? "Đặc sản Bình Định làm thủ công, đóng gói lạnh cẩn thận và giao nhanh toàn quốc."
      : undefined);
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? "https://trebinhdinh.com";
  const productUrl = `${baseUrl}${localizedPath(lang, "productDetail", product.slug)}`;

  const firstCategoryId = product.ProductCategory?.[0]?.Category?.id;
  const relatedProducts = firstCategoryId
    ? await getRelatedProductsByCategoryService(firstCategoryId, product.id, 4)
    : [];
  const related = relatedProducts
    .slice(0, 4)
    .map((p) => {
      const l = localizeProduct(p, lang);
      return {
      id: p.id,
      slug: p.slug,
      name: l.name,
      nameVi: p.name,
      nameEn: p.nameEn,
      pricePerUnit: Number(p.pricePerUnit),
      unitType: p.unitType,
      stockQuantity: p.stockQuantity,
      origin: l.origin,
      img: p.img,
      note: l.note,
      category: p.ProductCategory?.[0]?.Category
        ? { name: localizeCategoryName(p.ProductCategory[0].Category, lang) }
        : undefined,
      isMarketPrice: Boolean(p.isMarketPrice) || Number(p.pricePerUnit) < 1000,
      };
    });

  const breadcrumbsSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: t.home,
        item: `${baseUrl}${localizedPath(lang, "home") === "/" ? "" : localizedPath(lang, "home")}`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: t.products,
        item: `${baseUrl}${localizedPath(lang, "products")}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: loc.name,
        item: productUrl,
      },
    ],
  };

  const productSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    ...(lang === "en" ? { inLanguage: "en" } : {}),
    name: loc.name,
    description: descriptionText,
    image: [product.img, ...(product.images ?? [])].filter(Boolean),
    sku: product.sku,
    category: categoryName,
    brand: {
      "@type": "Brand",
      name: "Tré Bà Liên",
    },
    offers: isMarketPrice
      ? {
          "@type": "Offer",
          priceCurrency: "VND",
          availability:
            product.stockQuantity > 0
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
          url: productUrl,
          seller: {
            "@type": "Organization",
            name: "Tré Bà Liên",
          },
          description: t.marketPrice,
        }
      : {
          "@type": "Offer",
          priceCurrency: "VND",
          price: Number(product.pricePerUnit).toString(),
          availability:
            product.stockQuantity > 0
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
          url: productUrl,
          seller: {
            "@type": "Organization",
            name: "Tré Bà Liên",
          },
        },
  };

  return (
    <div className="min-h-screen bg-[#f8f7f4] pt-8 max-[375px]:pt-6 md:pt-12 pb-20 max-[375px]:pb-16 md:pb-24 border-t border-slate-100">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <div className="container mx-auto max-w-6xl px-4 max-[375px]:px-3 md:px-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm max-[375px]:text-xs text-slate-500 mb-8 max-[375px]:mb-6 font-medium">
          <Link
            href={localizedPath(lang, "home")}
            className="hover:text-[#3a7851] transition-colors"
          >
            {t.home}
          </Link>
          <span className="text-slate-300">/</span>
          <Link
            href={localizedPath(lang, "products")}
            className="hover:text-[#3a7851] transition-colors"
          >
            {t.products}
          </Link>
          <span className="text-slate-300">/</span>
          <span className="text-slate-800 line-clamp-1">{loc.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-[375px]:gap-8 lg:gap-16 items-start mb-24 max-[375px]:mb-16">
          {/* Left: Image Gallery */}
          <div className="w-full">
            <ProductGallery
              img={product.img}
              images={product.images}
              name={loc.name}
              note={loc.note}
            />
          </div>

          {/* Right: Product Details */}
          <div className="flex flex-col">
            {categoryName && (
              <div className="flex items-center gap-2 text-emerald-600 text-sm font-bold uppercase tracking-widest mb-4">
                <Bookmark className="w-4 h-4" />
                {categoryName}
              </div>
            )}

            <h1 className="text-3xl max-[375px]:text-2xl md:text-5xl font-bold text-slate-900 leading-[1.15] mb-6 max-[375px]:mb-4">
              {loc.name}
            </h1>

            <div className="flex flex-wrap items-end gap-2.5 md:gap-3 mb-4 max-[375px]:mb-3">
              {isMarketPrice ? (
                <span className="text-2xl max-[375px]:text-xl md:text-4xl font-extrabold text-amber-600">
                  {t.marketPrice}
                </span>
              ) : (
                <>
                  <span className="text-3xl max-[375px]:text-2xl md:text-4xl font-extrabold text-[#3a7851]">
                    {formatVND(Number(product.pricePerUnit), lang)}
                  </span>
                  <span className="text-slate-500 text-base max-[375px]:text-sm md:text-lg mb-1 font-medium">
                    / {unit}
                  </span>
                </>
              )}
            </div>

            {isMarketPrice && (
              <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 mb-8 flex items-start gap-3">
                <p className="text-sm text-amber-800 leading-relaxed font-medium">
                  {t.marketPriceNote}
                </p>
              </div>
            )}

            {(cleanDesc || t.fallbackDescription) && (
              <p className="text-slate-600 text-base max-[375px]:text-sm md:text-lg leading-relaxed mb-8 max-[375px]:mb-6 md:mb-10 w-full md:w-[90%]">
                {cleanDesc || t.fallbackDescription}
              </p>
            )}

            {/* Quick Specs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-8 max-[375px]:mb-6 md:mb-10">
              {(lang === "vi" || loc.origin) && (
                <div className="bg-white rounded-[1.25rem] max-[375px]:rounded-xl p-4 max-[375px]:p-3 flex items-center gap-4 max-[375px]:gap-3 shadow-sm border border-slate-100">
                  <div className="bg-emerald-50 w-12 h-12 max-[375px]:w-10 max-[375px]:h-10 rounded-full flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 max-[375px]:w-4 max-[375px]:h-4 text-emerald-600" />
                  </div>
                  <div>
                    <div className="text-[11px] max-[375px]:text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                      {t.origin}
                    </div>
                    <div className="font-semibold text-slate-800 max-[375px]:text-sm">
                      {loc.origin}
                    </div>
                  </div>
                </div>
              )}
              <div className="bg-white rounded-[1.25rem] max-[375px]:rounded-xl p-4 max-[375px]:p-3 flex items-center gap-4 max-[375px]:gap-3 shadow-sm border border-slate-100">
                <div className="bg-emerald-50 w-12 h-12 max-[375px]:w-10 max-[375px]:h-10 rounded-full flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5 max-[375px]:w-4 max-[375px]:h-4 text-emerald-600" />
                </div>
                <div>
                  <div className="text-[11px] max-[375px]:text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                    {t.shelfLife}
                  </div>
                  <div className="font-semibold text-slate-800 max-[375px]:text-sm">
                    {fmt(t.shelfLifeDays, { n: product.shelfLifeDays ?? "" })}
                  </div>
                </div>
              </div>
            </div>

            {/* Add to Cart Actions */}
            <div className="bg-white rounded-[1.5rem] max-[375px]:rounded-[1.25rem] p-4 max-[375px]:p-3.5 sm:p-6 shadow-sm border border-slate-100 mb-8">
              <ProductActions
                product={{
                  id: product.id,
                  name: loc.name,
                  nameVi: product.name,
                  nameEn: product.nameEn,
                  slug: product.slug,
                  pricePerUnit: Number(product.pricePerUnit),
                  unitType: product.unitType,
                  stockQuantity: product.stockQuantity,
                  img: product.img,
                  isMarketPrice,
                }}
              />
            </div>

            {/* Reassurances */}
            <div className="flex flex-wrap items-center justify-start gap-4 max-[375px]:gap-3 sm:gap-8">
              <div className="flex items-center gap-2.5 text-sm max-[375px]:text-xs font-medium text-slate-600">
                <div className="bg-emerald-100 rounded-full p-1">
                  <ChefHat className="w-4 h-4 text-emerald-700" />
                </div>
                {t.traditional}
              </div>
              <div className="flex items-center gap-2.5 text-sm max-[375px]:text-xs font-medium text-slate-600">
                <div className="bg-emerald-100 rounded-full p-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                </div>
                {t.noPreservatives}
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div className="mt-20 max-[375px]:mt-14">
            <h2 className="text-3xl max-[375px]:text-2xl font-bold mb-10 max-[375px]:mb-6 text-slate-900 flex items-center gap-4">
              <span className="bg-[#3a7851] w-2 max-[375px]:w-1.5 h-8 max-[375px]:h-6 rounded-full"></span>
              {t.related}
            </h2>
            <ProductGrid products={related} />
          </div>
        )}
      </div>
    </div>
  );
}
