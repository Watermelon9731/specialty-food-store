type Lang = "vi" | "en";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "https://trebinhdinh.com";

export function blogPath(lang: Lang, slug?: string): string {
  const base = lang === "vi" ? "/tin-tuc" : "/en/blog";
  return slug ? `${base}/${slug}` : base;
}

// Admin override is honoured only when it is blank-free and stays inside this language's blog.
export function blogCanonical(lang: Lang, slug: string, override?: string): string {
  const o = override?.trim();
  return o && o.startsWith(blogPath(lang)) ? o : blogPath(lang, slug);
}

export function blogAlternates(
  lang: Lang,
  slug: string,
  pair: { slug: string; noIndex?: boolean } | null,
) {
  if (!pair || pair.noIndex) return undefined;
  const vi = BASE_URL + blogPath("vi", lang === "vi" ? slug : pair.slug);
  const en = BASE_URL + blogPath("en", lang === "en" ? slug : pair.slug);
  return { languages: { vi, en, "x-default": vi } };
}
