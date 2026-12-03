import { NextResponse } from "next/server";
import { client } from "@/sanity/client";
import { db } from "@/lib/db";
import { PATH } from "@/constants/path";
import { blogPath } from "@/i18n/blog";

// Image library (Sanity assets) for the admin: list with "where is it used", and delete.
// Auth: middleware guards every /api/admin/*.

const PAGE_SIZE = 48;
const CMS_URL = "https://cms.trebinhdinh.com";

export type ImageUsage = {
  kind: "post" | "doc" | "product" | "category";
  title: string;
  href?: string; // public page
  editHref?: string; // Studio / admin
  draft?: boolean;
};

export type AdminImage = {
  id: string;
  url: string;
  filename: string;
  size: number;
  width?: number;
  height?: number;
  createdAt: string;
  usages: ImageUsage[];
};

type SanityRef = {
  _id: string;
  _type: string;
  title?: string;
  name?: string;
  slug?: string;
  language?: "vi" | "en";
};

type SanityAsset = {
  _id: string;
  url: string;
  originalFilename?: string;
  size: number;
  _createdAt: string;
  dimensions?: { width: number; height: number };
  refs: SanityRef[];
};

const ASSET_FIELDS = `{
  _id, url, originalFilename, size, _createdAt,
  "dimensions": metadata.dimensions,
  "refs": *[references(^._id)]{ _id, _type, title, name, "slug": slug.current, language }
}`;

function sanity() {
  const token = process.env.SANITY_WRITE_TOKEN;
  if (!token) throw new Error("SANITY_WRITE_TOKEN is not set");
  // raw: drafts reference assets too, and deleting their image breaks them just the same
  return client.withConfig({ token, useCdn: false, perspective: "raw" });
}

// Published and draft copies of one document collapse into one row.
function docUsages(refs: SanityRef[]): ImageUsage[] {
  const byId = new Map<string, { ref: SanityRef; published: boolean }>();
  for (const ref of refs) {
    const id = ref._id.replace(/^drafts\./, "").replace(/^versions\.[^.]+\./, "");
    const published = id === ref._id;
    const prev = byId.get(id);
    if (!prev || published) byId.set(id, { ref, published: published || !!prev?.published });
  }
  return [...byId].map(([id, { ref, published }]) => {
    const isPost = ref._type === "post";
    return {
      kind: isPost ? "post" : "doc",
      title: ref.title || ref.name || `${ref._type} ${id}`,
      href:
        isPost && published && ref.slug
          ? PATH.STORE + blogPath(ref.language ?? "vi", ref.slug)
          : undefined,
      editHref: `${CMS_URL}/intent/edit/id=${id};type=${ref._type}`,
      draft: !published,
    };
  });
}

// Products and categories store the CDN URL as text, so match on the asset's file name.
async function urlUsages(): Promise<(url: string) => ImageUsage[]> {
  const [products, categories] = await Promise.all([
    db.from("Product").select("name, slug, img, images").eq("isDeleted", false),
    db.from("Category").select("name, image"),
  ]);
  if (products.error) throw products.error;
  if (categories.error) throw categories.error;
  return (url) => {
    const file = url.split("/").pop()!;
    const hit = (s?: string | null) => !!s && s.includes(file);
    return [
      ...products.data
        .filter((p) => hit(p.img) || (p.images ?? []).some(hit))
        .map((p) => ({
          kind: "product" as const,
          title: p.name,
          href: PATH.STORE + PATH.PRODUCTS.DETAIL(p.slug),
          editHref: PATH.ADMIN.INVENTORY,
        })),
      ...categories.data
        .filter((c) => hit(c.image))
        .map((c) => ({ kind: "category" as const, title: c.name })),
    ];
  };
}

function toImage(a: SanityAsset, byUrl: (url: string) => ImageUsage[]): AdminImage {
  return {
    id: a._id,
    url: a.url,
    filename: a.originalFilename ?? a._id,
    size: a.size,
    width: a.dimensions?.width,
    height: a.dimensions?.height,
    createdAt: a._createdAt,
    usages: [...docUsages(a.refs), ...byUrl(a.url)],
  };
}

export async function GET(request: Request) {
  const page = Math.max(1, Number(new URL(request.url).searchParams.get("page")) || 1);
  const from = (page - 1) * PAGE_SIZE;
  try {
    const [{ total, assets }, byUrl] = await Promise.all([
      sanity().fetch<{ total: number; assets: SanityAsset[] }>(
        `{
          "total": count(*[_type == "sanity.imageAsset"]),
          "assets": *[_type == "sanity.imageAsset"] | order(_createdAt desc) [$from...$to] ${ASSET_FIELDS}
        }`,
        { from, to: from + PAGE_SIZE },
      ),
      urlUsages(),
    ]);
    return NextResponse.json({
      success: true,
      images: assets.map((a) => toImage(a, byUrl)),
      pagination: { page, pageSize: PAGE_SIZE, total, totalPages: Math.ceil(total / PAGE_SIZE) },
    });
  } catch (error) {
    console.error("Images GET failed", error);
    return NextResponse.json({ success: false, error: "Không tải được ảnh" }, { status: 500 });
  }
}

// ?id=image-...  Re-checks usage server-side: blocked while a Sanity document uses the image
// (the owner must remove it in Studio first); product/category usage needs &confirm=1.
export async function DELETE(request: Request) {
  const params = new URL(request.url).searchParams;
  const id = params.get("id") ?? "";
  if (!/^image-[A-Za-z0-9-]+$/.test(id)) {
    return NextResponse.json({ success: false, error: "Thiếu id ảnh" }, { status: 400 });
  }
  try {
    const [asset, byUrl] = await Promise.all([
      sanity().fetch<SanityAsset | null>(`*[_id == $id][0] ${ASSET_FIELDS}`, { id }),
      urlUsages(),
    ]);
    if (!asset) {
      return NextResponse.json({ success: false, error: "Không tìm thấy ảnh" }, { status: 404 });
    }
    const image = toImage(asset, byUrl);
    if (asset.refs.length) {
      return NextResponse.json(
        { success: false, error: "Ảnh đang dùng trong bài viết. Gỡ ảnh khỏi bài trong Studio trước.", image },
        { status: 409 },
      );
    }
    if (image.usages.length && params.get("confirm") !== "1") {
      return NextResponse.json(
        { success: false, error: "Ảnh đang được dùng, cần xác nhận", image },
        { status: 409 },
      );
    }
    await sanity().delete(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Image delete failed", error);
    return NextResponse.json({ success: false, error: "Xoá thất bại" }, { status: 500 });
  }
}
