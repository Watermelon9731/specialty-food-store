import { urlFor } from "@/sanity/client";
import { SanityPost } from "@/types/sanity";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Calendar } from "lucide-react";
import { PortableText } from "@portabletext/react";
import { notFound } from "next/navigation";
import { getBlogPostBySlugService } from "@/server/blog/service";
import type { Metadata } from "next";
import { BASE_OPEN_GRAPH, SITE_NAME, stripBrandSuffix } from "@/constants/seo";
import type { ReactNode } from "react";
import { getDictionary } from "@/i18n";
import { blogAlternates, blogCanonical, blogPath } from "@/i18n/blog";
import { localizedPath, type Lang } from "@/i18n/routing";
import { EnContactButtons } from "@/components/EnContactButtons";

type PortableImageValue = {
  asset?: { _ref?: string };
  alt?: string;
  caption?: string;
};
type PortableVideoValue = {
  url?: string;
  caption?: string;
};
type PortableLinkValue = {
  href?: string;
};
type PortableChildrenProps = {
  children?: ReactNode;
};
// CMS editors paste full https://trebinhdinh.com/... URLs (Sanity's url field rejects
// relative ones). Treat those as internal so they use client navigation and keep the referrer.
function toInternalPath(href: string) {
  if (href.startsWith("/") && !href.startsWith("//")) {
    return href;
  }
  try {
    const url = new URL(href);
    const host = url.hostname.replace(/^www\./, "");
    if (host === "trebinhdinh.com") {
      return `${url.pathname}${url.search}${url.hash}`;
    }
  } catch {
    // not an absolute URL
  }
  return null;
}

function isFacebookUrl(url: string) {
  try {
    const host = new URL(url).hostname.replace(/^(www|m)\./, "");
    return host === "facebook.com" || host === "fb.watch";
  } catch {
    return false;
  }
}

function getPortableTextComponents(postTitle: string, lang: Lang) {
  const t = getDictionary(lang).blog.post;
  return {
    types: {
      image: ({ value }: { value?: PortableImageValue }) => {
        if (!value?.asset?._ref) {
          return null;
        }
        const rawAlt = value?.alt?.trim();
        const isGenericAlt =
          !rawAlt || /^(image|hình bài viết|hinh bai viet)$/i.test(rawAlt);
        const imageAlt =
          (!isGenericAlt && rawAlt) ||
          value?.caption?.trim() ||
          t.imageAlt.replace("{title}", postTitle);

        return (
          <figure className="my-8 mx-auto text-center rounded-2xl overflow-hidden shadow-sm relative w-full h-[300px] sm:h-[450px] bg-slate-100 ring-1 ring-slate-100">
            {/* Blurred Background Layer for Non-fitting Images */}
            <div className="absolute inset-0 opacity-40">
              <Image
                src={urlFor(value).url()}
                alt=""
                fill
                sizes="(max-width: 768px) 100vw, 800px"
                className="object-cover blur-2xl scale-110"
              />
            </div>

            {/* Main Crisp Image on Top */}
            <Image
              src={urlFor(value).url()}
              alt={imageAlt}
              fill
              sizes="(max-width: 768px) 100vw, 800px"
              className="object-contain relative z-10"
            />
          </figure>
        );
      },
      videoEmbed: ({ value }: { value?: PortableVideoValue }) => {
        const url = value?.url?.trim();
        if (!url) {
          return null;
        }
        const caption = value?.caption?.trim();
        if (!isFacebookUrl(url)) {
          return (
            <p className="text-slate-700 leading-relaxed mb-6 text-lg">
              <a href={url} rel="noreferrer noopener" className="text-[#3a7851] hover:underline font-semibold">
                {caption || t.watchVideo}
              </a>
            </p>
          );
        }
        // Reels are 9:16; the FB plugin player letterboxes landscape videos inside the same box.
        const src = `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false`;
        return (
          <figure className="my-8 mx-auto w-full max-w-[360px]">
            <div className="relative w-full aspect-9/16 rounded-2xl overflow-hidden bg-slate-100 ring-1 ring-slate-100 shadow-sm">
              <iframe
                src={src}
                title={caption || t.videoTitle.replace("{title}", postTitle)}
                loading="lazy"
                allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                allowFullScreen
                className="absolute inset-0 w-full h-full border-0"
              />
            </div>
            {caption && (
              <figcaption className="mt-3 text-center text-sm text-slate-500">{caption}</figcaption>
            )}
          </figure>
        );
      },
    },
    marks: {
      link: ({
        children,
        value,
      }: PortableChildrenProps & { value?: PortableLinkValue }) => {
        const href = value?.href || "";
        if (!href) {
          return <>{children}</>;
        }

        const className =
          "text-[#3a7851] hover:underline font-semibold transition-all";
        const internalPath = toInternalPath(href);
        if (internalPath) {
          return (
            <Link href={internalPath} className={className}>
              {children}
            </Link>
          );
        }
        return (
          <a href={href} rel="noreferrer noopener" className={className}>
            {children}
          </a>
        );
      },
    },
    block: {
      normal: ({ children }: PortableChildrenProps) => (
        <p className="text-slate-700 leading-relaxed mb-6 text-lg">{children}</p>
      ),
      h2: ({ children }: PortableChildrenProps) => (
        <h2 className="text-3xl font-bold text-slate-900 mt-12 mb-6">
          {children}
        </h2>
      ),
      h3: ({ children }: PortableChildrenProps) => (
        <h3 className="text-2xl font-bold text-slate-900 mt-10 mb-4">
          {children}
        </h3>
      ),
      blockquote: ({ children }: PortableChildrenProps) => (
        <blockquote className="border-l-4 border-[#3a7851] bg-emerald-50/50 pl-6 py-4 pr-4 my-8 italic text-slate-700 rounded-r-2xl text-xl leading-relaxed">
          {children}
        </blockquote>
      ),
    },
    list: {
      bullet: ({ children }: PortableChildrenProps) => (
        <ul className="list-disc leading-relaxed text-slate-700 mb-6 pl-6 text-lg space-y-2">
          {children}
        </ul>
      ),
      number: ({ children }: PortableChildrenProps) => (
        <ol className="list-decimal leading-relaxed text-slate-700 mb-6 pl-6 text-lg space-y-2">
          {children}
        </ol>
      ),
    },
  };
}

export async function blogPostMetadata(lang: Lang, slug: string) {
  const t = getDictionary(lang).blog.post;
  const post = await getBlogPostBySlugService(slug, lang);
  if (!post) {
    return {
      title: t.notFound,
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const title = stripBrandSuffix(post.metaTitle || post.title);
  const description = post.metaDescription || post.excerpt || t.description;
  const canonical = blogCanonical(lang, slug, post.canonicalUrl);
  const shouldNoIndex = Boolean(post.noIndex);
  const imageUrl = post.mainImage?.asset?.url;

  return {
    title,
    description,
    keywords: post.metaKeywords?.length ? post.metaKeywords : undefined,
    alternates: {
      canonical,
      ...blogAlternates(lang, slug, post.pair, shouldNoIndex),
    },
    robots: shouldNoIndex
      ? {
          index: false,
          follow: false,
          googleBot: {
            index: false,
            follow: false,
          },
        }
      : undefined,
    openGraph: {
      siteName: BASE_OPEN_GRAPH.siteName,
      locale: lang === "en" ? "en_US" : BASE_OPEN_GRAPH.locale,
      title,
      description,
      type: "article",
      url: canonical,
      publishedTime: post.publishedAt ?? post._updatedAt,
      modifiedTime: post._updatedAt,
      authors: post.authorName ? [post.authorName] : undefined,
      images: imageUrl
        ? [
            {
              url: imageUrl,
              alt: post.mainImage?.alt?.trim() || stripBrandSuffix(post.title),
            },
          ]
        : BASE_OPEN_GRAPH.images,
    },
  } satisfies Metadata;
}

export async function BlogPostView({ lang, slug }: { lang: Lang; slug: string }) {
  const t = getDictionary(lang).blog.post;
  const locale = lang === "vi" ? "vi-VN" : "en-US";
  const post: SanityPost | null = await getBlogPostBySlugService(slug, lang);

  if (!post) {
    notFound();
  }

  const displayTitle = stripBrandSuffix(post.title);
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? "https://trebinhdinh.com";
  const canonical = blogCanonical(lang, slug, post.canonicalUrl);
  const postUrl = canonical.startsWith("http") ? canonical : `${baseUrl}${canonical}`;
  const blogPostingSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: displayTitle,
    description: post.metaDescription || post.excerpt || t.description,
    image: [post.mainImage?.asset?.url || `${baseUrl}/og-image.jpg`],
    datePublished: post.publishedAt ?? post._updatedAt,
    dateModified: post._updatedAt || post.publishedAt,
    inLanguage: lang === "vi" ? "vi-VN" : "en",
    mainEntityOfPage: { "@type": "WebPage", "@id": postUrl },
    url: postUrl,
    // The brand itself is the author unless a real person is set in Sanity.
    author:
      post.authorName && post.authorName !== SITE_NAME
        ? { "@type": "Person", name: post.authorName }
        : { "@type": "Organization", name: SITE_NAME, url: baseUrl },
    publisher: {
      "@type": "Organization",
      name: "Tré Bà Liên",
      url: baseUrl,
      logo: { "@type": "ImageObject", url: `${baseUrl}/apple-icon.png` },
    },
    keywords: post.metaKeywords?.length ? post.metaKeywords.join(", ") : undefined,
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: t.home, item: baseUrl + localizedPath(lang, "home").replace(/^\/$/, "") },
      { "@type": "ListItem", position: 2, name: t.blog, item: baseUrl + blogPath(lang) },
      { "@type": "ListItem", position: 3, name: displayTitle, item: postUrl },
    ],
  };

  return (
    <div className="min-h-screen bg-[#f8f7f4] pb-24 text-slate-800">
      <script
        type="application/ld+json"
        // CMS text: escape "<" so a title can't close the script tag
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([blogPostingSchema, breadcrumbSchema]).replace(/</g, "\\u003c"),
        }}
      />
      {/* ── HEADER BÀI VIẾT ── */}
      <section className="bg-white pt-32 pb-16 px-4 md:px-6 relative border-b border-slate-200">
        <div className="container mx-auto max-w-3xl relative z-10 text-center">
          <Link
            href={blogPath(lang)}
            className="inline-flex items-center text-[#3a7851] font-bold text-sm uppercase tracking-widest mb-10 hover:-translate-x-1 transition-transform"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t.back}
          </Link>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight text-slate-900">
            {displayTitle}
          </h1>

          <div className="flex items-center justify-center gap-2 text-sm text-slate-500 font-medium mb-8">
            <Calendar className="w-4 h-4 text-[#3a7851]" />
            <time dateTime={post.publishedAt ?? post._updatedAt ?? ""}>
              {new Date((post.publishedAt ?? post._updatedAt ?? "")).toLocaleDateString(locale, {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </time>
            {lang === "en" && post._updatedAt && (
              <span>
                · {t.updatedLabel}{" "}
                <time dateTime={post._updatedAt}>
                  {new Date(post._updatedAt).toLocaleDateString(locale, {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </time>
              </span>
            )}
          </div>
        </div>
      </section>

      {/* ── NỘI DUNG CHÍNH ── */}
      <main className="container mx-auto max-w-3xl px-4 md:px-6 mt-16">
        {/* Cover Image */}
        {post.mainImage?.asset?.url && (
          <div className="relative w-full aspect-21/9 bg-[#f5f3ef] rounded-[2.5rem] overflow-hidden shadow-xl mb-16 border border-slate-100">
            <Image
              src={post.mainImage.asset.url}
              fill
              sizes="(max-width: 768px) 100vw, 800px"
              priority
              alt={post.mainImage.alt?.trim() || displayTitle}
              className="object-cover"
            />
          </div>
        )}

        {/* Portable Text Content */}
        <article className="prose prose-lg prose-emerald max-w-none">
          {post.body ? (
            <PortableText
              value={post.body}
              components={getPortableTextComponents(displayTitle, lang)}
            />
          ) : (
            <div className="text-center text-slate-500 py-12">
              {t.empty}
            </div>
          )}
        </article>

        {post.authorName && (
          <aside
            aria-label={t.aboutAuthor}
            className="mt-16 flex gap-4 sm:gap-5 items-start rounded-2xl bg-white p-5 sm:p-6 ring-1 ring-slate-200"
          >
            <div
              aria-hidden
              className="shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#3a7851] text-white flex items-center justify-center text-lg sm:text-xl font-bold"
            >
              {post.authorName.trim().charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-widest text-[#3a7851]">
                {t.aboutAuthor}
              </p>
              <p className="mt-1 text-lg font-bold text-slate-900">{post.authorName}</p>
              {post.authorBio && (
                <p className="mt-2 text-slate-600 leading-relaxed">{post.authorBio}</p>
              )}
              {post.authorName === SITE_NAME && (
                <Link
                  href={localizedPath(lang, "about")}
                  className="mt-3 inline-block text-sm font-semibold text-[#3a7851] hover:underline"
                >
                  {t.aboutBrand}
                </Link>
              )}
            </div>
          </aside>
        )}

        {post.related && post.related.length > 0 && (
          <section aria-labelledby="related-heading" className="mt-16">
            <h2 id="related-heading" className="text-2xl font-bold text-slate-900 mb-6">
              {t.related}
            </h2>
            <ul className="grid gap-5 sm:grid-cols-3">
              {post.related.map((item) => {
                const itemTitle = stripBrandSuffix(item.title);
                return (
                  <li key={item._id}>
                    <Link
                      href={blogPath(lang, item.slug.current)}
                      className="group flex sm:flex-col h-full gap-4 sm:gap-0 bg-white rounded-2xl ring-1 ring-slate-200 overflow-hidden hover:ring-[#3a7851] transition-colors"
                    >
                      <div className="relative shrink-0 w-28 sm:w-full aspect-square sm:aspect-4/3 bg-[#f5f3ef]">
                        {item.mainImage?.asset?.url && (
                          <Image
                            src={item.mainImage.asset.url}
                            alt={item.mainImage.alt?.trim() || itemTitle}
                            fill
                            sizes="(max-width: 640px) 112px, 250px"
                            className="object-cover"
                          />
                        )}
                      </div>
                      <h3 className="py-3 pr-3 sm:p-4 font-bold text-slate-900 leading-snug line-clamp-3 group-hover:text-[#3a7851] transition-colors">
                        {itemTitle}
                      </h3>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {lang === "en" && (
          <section className="mt-16 rounded-2xl bg-[#1a3d2b] p-6 text-center text-white sm:p-8">
            <h2 className="text-2xl font-bold">{t.ctaTitle}</h2>
            <p className="mx-auto mt-3 max-w-xl text-emerald-50/80">{t.ctaText}</p>
            <EnContactButtons
              tone="dark"
              className="mt-6 justify-center"
              text={getDictionary("en").contactWidget.waText}
            />
          </section>
        )}

        {/* Footer Navigation or CTA */}
        <div className="mt-20 pt-10 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-6">
          <Link href={blogPath(lang)}>
            <button className="px-6 py-3 rounded-full bg-slate-100 text-slate-600 hover:bg-[#3a7851] hover:text-white font-bold text-sm transition-colors">
              {t.moreArticles}
            </button>
          </Link>
          <Link href={localizedPath(lang, "products")}>
            <button className="px-6 py-3 rounded-full bg-[#3a7851] text-white hover:bg-[#2f6342] font-bold text-sm transition-colors shadow-lg shadow-emerald-900/20">
              {t.explore}
            </button>
          </Link>
        </div>
      </main>
    </div>
  );
}
