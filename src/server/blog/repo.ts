import { client } from "@/sanity/client";
import type { Lang } from "@/i18n/routing";
import type { SanityPost } from "@/types/sanity";

export type BlogSitemapItem = {
  language: "vi" | "en";
  noIndex?: boolean;
  pair?: { slug: string; noIndex?: boolean } | null;
  slug: { current: string };
  publishedAt?: string;
  _updatedAt?: string;
};

const BLOG_REVALIDATE_SECONDS = 300;

const BLOG_LIST_QUERY = `
  *[
    _type == "post" &&
    defined(slug.current) &&
    coalesce(language, "vi") == $lang &&
    !(_id in path("drafts.**")) &&
    (!defined(publishedAt) || publishedAt <= now())
  ] | order(coalesce(publishedAt, _createdAt) desc) {
    _id,
    title,
    slug,
    publishedAt,
    _updatedAt,
    excerpt,
    mainImage {
      asset->{
        _id,
        url
      }
    }
  }
`;

const BLOG_DETAIL_QUERY = `
  *[
    _type == "post" &&
    slug.current == $slug &&
    coalesce(language, "vi") == $lang &&
    !(_id in path("drafts.**")) &&
    (!defined(publishedAt) || publishedAt <= now())
  ][0] {
    _id,
    title,
    slug,
    publishedAt,
    excerpt,
    body,
    metaTitle,
    metaDescription,
    metaKeywords,
    canonicalUrl,
    noIndex,
    _updatedAt,
    "authorName": author->name,
    "authorBio": select(coalesce(language, "vi") == "en" => author->bioEn, pt::text(author->bio)),
    language,
    "pair": select(
      coalesce(language, "vi") == "en" => *[
        _id == ^.translationOf._ref &&
        !(_id in path("drafts.**")) &&
        (!defined(publishedAt) || publishedAt <= now())
      ][0] { "slug": slug.current, noIndex },
      *[
        _type == "post" &&
        language == "en" &&
        translationOf._ref == ^._id &&
        !(_id in path("drafts.**")) &&
        (!defined(publishedAt) || publishedAt <= now())
      ] | order(coalesce(publishedAt, _createdAt) desc)[0] { "slug": slug.current, noIndex }
    ),
    // Same-category posts first, then newest.
    "related": *[
      _type == "post" &&
      _id != ^._id &&
      defined(slug.current) &&
      coalesce(language, "vi") == $lang &&
      !(_id in path("drafts.**")) &&
      (!defined(publishedAt) || publishedAt <= now())
    ] | order(count(categories[_ref in ^.^.categories[]._ref]) desc, coalesce(publishedAt, _createdAt) desc)[0...3] {
      _id,
      title,
      slug,
      mainImage { alt, asset->{ url } }
    },
    mainImage {
      alt,
      asset->{
        _id,
        url
      }
    }
  }
`;

const BLOG_SLUGS_QUERY = `
  *[
    _type == "post" &&
    defined(slug.current) &&
    coalesce(language, "vi") == $lang &&
    !(_id in path("drafts.**")) &&
    (!defined(publishedAt) || publishedAt <= now())
  ] | order(coalesce(publishedAt, _createdAt) desc) {
    slug
  }
`;

const BLOG_SITEMAP_QUERY = `
  *[
    _type == "post" &&
    defined(slug.current) &&
    !(_id in path("drafts.**")) &&
    (!defined(publishedAt) || publishedAt <= now())
  ] {
    slug,
    publishedAt,
    _updatedAt,
    "language": coalesce(language, "vi"),
    noIndex,
    "pair": select(
      coalesce(language, "vi") == "en" => *[
        _id == ^.translationOf._ref &&
        !(_id in path("drafts.**")) &&
        (!defined(publishedAt) || publishedAt <= now())
      ][0] { "slug": slug.current, noIndex },
      *[
        _type == "post" &&
        language == "en" &&
        translationOf._ref == ^._id &&
        !(_id in path("drafts.**")) &&
        (!defined(publishedAt) || publishedAt <= now())
      ] | order(coalesce(publishedAt, _createdAt) desc)[0] { "slug": slug.current, noIndex }
    )
  }
`;

export const getBlogPosts = async (lang: Lang): Promise<SanityPost[]> => {
  try {
    const posts = await client.fetch<SanityPost[]>(
      BLOG_LIST_QUERY,
      { lang },
      {
        next: {
          revalidate: BLOG_REVALIDATE_SECONDS,
          tags: ["sanity:blog", "sanity:blog:list"],
        },
      },
    );

    return posts ?? [];
  } catch (error) {
    console.error("[sanity-blog] Failed to fetch blog list", error);
    return [];
  }
};

export const getBlogPostBySlug = async (
  slug: string,
  lang: Lang,
): Promise<SanityPost | null> => {
  if (!slug?.trim()) {
    return null;
  }

  try {
    const post = await client.fetch<SanityPost | null>(
      BLOG_DETAIL_QUERY,
      { slug, lang },
      {
        next: {
          revalidate: BLOG_REVALIDATE_SECONDS,
          tags: ["sanity:blog", "sanity:blog:detail", `sanity:blog:${lang}:${slug}`],
        },
        // Keep post detail strictly on published perspective for safe public SEO.
        perspective: "published",
      },
    );

    return post ?? null;
  } catch (error) {
    console.error(`[sanity-blog] Failed to fetch blog detail for slug="${slug}"`, error);
    return null;
  }
};

export const getBlogPostSlugs = async (lang: Lang): Promise<string[]> => {
  try {
    const posts = await client.fetch<Array<{ slug?: { current?: string } }>>(
      BLOG_SLUGS_QUERY,
      { lang },
      {
        next: {
          revalidate: BLOG_REVALIDATE_SECONDS,
          tags: ["sanity:blog", "sanity:blog:slugs"],
        },
      },
    );

    return (posts ?? [])
      .map((post) => post.slug?.current?.trim())
      .filter((slug): slug is string => Boolean(slug));
  } catch (error) {
    console.error("[sanity-blog] Failed to fetch blog slugs", error);
    return [];
  }
};

export const getBlogPostsForSitemap = async (): Promise<BlogSitemapItem[]> => {
  try {
    const posts = await client.fetch<BlogSitemapItem[]>(
      BLOG_SITEMAP_QUERY,
      {},
      {
        next: {
          revalidate: BLOG_REVALIDATE_SECONDS,
          tags: ["sanity:blog", "sanity:blog:sitemap"],
        },
      },
    );

    return posts ?? [];
  } catch (error) {
    console.error("[sanity-blog] Failed to fetch blog posts for sitemap", error);
    return [];
  }
};
