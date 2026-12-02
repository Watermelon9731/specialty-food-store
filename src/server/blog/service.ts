import { cache } from "react";
import type { Lang } from "@/i18n/routing";
import {
  getBlogPostBySlug,
  getBlogPosts,
  getBlogPostsForSitemap,
  getBlogPostSlugs,
} from "./repo";

export const getBlogPostsService = cache(async (lang: Lang) => {
  return await getBlogPosts(lang);
});

export const getBlogPostBySlugService = cache(async (slug: string, lang: Lang) => {
  return await getBlogPostBySlug(slug, lang);
});

export const getBlogPostSlugsService = cache(async (lang: Lang) => {
  return await getBlogPostSlugs(lang);
});

export const getBlogPostsForSitemapService = cache(async () => {
  return await getBlogPostsForSitemap();
});
