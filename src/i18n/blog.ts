type Lang = "vi" | "en";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "https://trebinhdinh.com";

export function blogPath(lang: Lang, slug?: string): string {
  const base = lang === "vi" ? "/tin-tuc" : "/en/blog";
  return slug ? `${base}/${slug}` : base;
}

// Admin override is honoured only when it stays inside this language's blog (relative or on our own host).
export function blogCanonical(lang: Lang, slug: string, override?: string): string {
  const o = override?.trim();
  if (!o) return blogPath(lang, slug);
  const base = blogPath(lang);
  const path = o.startsWith("http") ? o.replace(/^https?:\/\/[^/]+/, "") : o;
  return path === base || path.startsWith(base + "/") ? o : blogPath(lang, slug);
}

export function blogAlternates(
  lang: Lang,
  slug: string,
  pair: { slug: string; noIndex?: boolean } | null | undefined,
  selfNoIndex?: boolean,
) {
  if (!pair || pair.noIndex || selfNoIndex) return undefined;
  const vi = BASE_URL + blogPath("vi", lang === "vi" ? slug : pair.slug);
  const en = BASE_URL + blogPath("en", lang === "en" ? slug : pair.slug);
  return { languages: { vi, en, "x-default": vi } };
}
