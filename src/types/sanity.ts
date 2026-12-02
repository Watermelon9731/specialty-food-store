import type { PortableTextBlock } from "@portabletext/types";

export interface SanityPost {
  _id: string;
  title: string;
  slug: { current: string };
  publishedAt?: string;
  excerpt?: string;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string[];
  canonicalUrl?: string;
  noIndex?: boolean;
  _updatedAt?: string;
  authorName?: string;
  authorBio?: string;
  language?: "vi" | "en";
  pair?: { slug: string; noIndex?: boolean } | null;
  related?: Pick<SanityPost, "_id" | "title" | "slug" | "mainImage">[];
  mainImage?: {
    alt?: string;
    asset: {
      _ref: string;
      url: string;
    };
  };
  body?: PortableTextBlock[];
}
