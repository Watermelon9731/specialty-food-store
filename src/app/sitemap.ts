import type { MetadataRoute } from "next";
import { getProductsService } from "@/server/products/service";
import { getBlogPostsForSitemapService } from "@/server/blog/service";
import { ROUTES, localizedPath, languageAlternates, type RouteKey } from "@/i18n/routing";
import { blogAlternates, blogPath } from "@/i18n/blog";
import { isEnIndexable } from "@/i18n/product";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? "https://trebinhdinh.com";

  // Static public routes
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/tre-binh-dinh`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/san-pham`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/danh-muc`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/gioi-thieu`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/lien-he`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/dieu-khoan`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/chinh-sach-bao-mat`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/tin-tuc`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.7,
    },
  ];

  // EN twins of the static routes; both sides of each pair carry hreflang alternates.
  const enKeys = (Object.keys(ROUTES) as RouteKey[]).filter((k) => k !== "productDetail");
  const enStaticRoutes: MetadataRoute.Sitemap = enKeys.map((k) => ({
    url: baseUrl + localizedPath("en", k),
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: k === "home" || k === "tre" ? 0.9 : 0.6,
    alternates: languageAlternates(k),
  }));
  const viKeyByUrl = new Map(enKeys.map((k) => [baseUrl + localizedPath("vi", k), k]));
  for (const r of staticRoutes) {
    const k = viKeyByUrl.get(r.url === baseUrl ? baseUrl + "/" : r.url);
    if (k) r.alternates = languageAlternates(k);
  }

  // NOTE: Admin routes (/admin, /admin/orders, /admin/login, etc.)
  // are intentionally excluded — they are blocked in robots.ts as well.

  let productRoutes: MetadataRoute.Sitemap = [];
  let enProductRoutes: MetadataRoute.Sitemap = [];
  let postRoutes: MetadataRoute.Sitemap = [];

  try {
    const products = await getProductsService();

    const entry = (product: (typeof products)[number], lang: "vi" | "en") => ({
      url: baseUrl + localizedPath(lang, "productDetail", product.slug),
      lastModified: new Date(
        product.updatedAt || product.createdAt || new Date(),
      ),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    });
    // Only products with an English name get an EN URL, and only those carry hreflang.
    productRoutes = products.map((p) => ({
      ...entry(p, "vi"),
      ...(isEnIndexable(p) && { alternates: languageAlternates("productDetail", p.slug) }),
    }));
    enProductRoutes = products.filter(isEnIndexable).map((p) => ({
      ...entry(p, "en"),
      alternates: languageAlternates("productDetail", p.slug),
    }));
  } catch (error) {
    console.error("Error generating product sitemap routes:", error);
  }

  try {
    const posts = await getBlogPostsForSitemapService();
    // EN posts marked noIndex stay out of the sitemap; hreflang only for published, indexable pairs.
    postRoutes = posts
      .filter((post) => post.language === "vi" || !post.noIndex)
      .map((post) => ({
        url: baseUrl + blogPath(post.language, post.slug.current),
        lastModified: new Date(post._updatedAt || post.publishedAt || new Date()),
        changeFrequency: "weekly" as const,
        priority: 0.8,
        alternates: blogAlternates(post.language, post.slug.current, post.pair, post.noIndex),
      }));
  } catch (error) {
    console.error("Error generating blog sitemap routes:", error);
  }

  return [...staticRoutes, ...enStaticRoutes, ...productRoutes, ...enProductRoutes, ...postRoutes];
}
