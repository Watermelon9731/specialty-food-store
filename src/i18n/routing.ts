export type Lang = "vi" | "en";
export type RouteKey =
  | "home" | "tre" | "products" | "productDetail"
  | "categories" | "blog" | "about" | "contact" | "terms" | "privacy";

export const ROUTES: Record<RouteKey, { vi: string; en: string }> = {
  home: { vi: "/", en: "/en" },
  tre: { vi: "/tre-binh-dinh", en: "/en/tre-fermented-pork" },
  products: { vi: "/san-pham", en: "/en/products" },
  productDetail: { vi: "/san-pham/:slug", en: "/en/products/:slug" },
  categories: { vi: "/danh-muc", en: "/en/categories" },
  blog: { vi: "/tin-tuc", en: "/en/blog" },
  about: { vi: "/gioi-thieu", en: "/en/about" },
  contact: { vi: "/lien-he", en: "/en/contact" },
  terms: { vi: "/dieu-khoan", en: "/en/terms" },
  privacy: { vi: "/chinh-sach-bao-mat", en: "/en/privacy" },
};

// Internal folders behind the VN rewrites in next.config.ts.
const INTERNAL: Partial<Record<string, RouteKey>> = {
  "/products": "products", "/products/:slug": "productDetail",
  "/categories": "categories", "/blog": "blog", "/about": "about", "/contact": "contact",
  "/terms": "terms", "/privacy": "privacy",
};

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "https://trebinhdinh.com";

export function localizedPath(lang: Lang, key: RouteKey, slug?: string): string {
  return ROUTES[key][lang].replace(":slug", slug ?? "");
}

function match(pathname: string): { key: RouteKey; slug?: string } | null {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  for (const [key, p] of Object.entries(ROUTES) as [RouteKey, { vi: string; en: string }][]) {
    if (!p.vi.includes(":slug") && (path === p.vi || path === p.en)) return { key };
  }
  const detail = /^(?:\/san-pham|\/products|\/en\/products)\/([^/]+)$/.exec(path);
  if (detail) return { key: "productDetail", slug: detail[1] };
  if (/^(?:\/tin-tuc|\/blog|\/en\/blog)\/[^/]+$/.test(path)) return { key: "blog" };
  const key = INTERNAL[path];
  return key ? { key } : null;
}

export function counterpartPath(pathname: string, search: string, to: Lang): string {
  const m = match(pathname);
  // unknown paths -> target home
  if (!m) return localizedPath(to, "home");
  return localizedPath(to, m.key, m.slug) + search;
}

export function languageAlternates(key: RouteKey, slug?: string) {
  const vi = BASE_URL + localizedPath("vi", key, slug);
  const en = BASE_URL + localizedPath("en", key, slug);
  return { languages: { vi, en, "x-default": vi } };
}
