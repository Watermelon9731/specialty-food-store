import { db } from "@/lib/db";
import { PATH } from "@/constants/path";

// Products and categories store image CDN URLs as text (no Sanity reference), so image
// usage outside Sanity is found by URL. Shared by the admin library and the Studio tool.
export type UrlImageUser = {
  kind: "product" | "category";
  title: string;
  href?: string;
  editHref?: string;
  urls: string[];
};

export async function urlImageUsers(): Promise<UrlImageUser[]> {
  const [products, categories] = await Promise.all([
    db.from("Product").select("name, slug, img, images").eq("isDeleted", false),
    db.from("Category").select("name, image"),
  ]);
  if (products.error) throw products.error;
  if (categories.error) throw categories.error;
  return [
    ...products.data.map((p) => ({
      kind: "product" as const,
      title: p.name,
      href: PATH.STORE + PATH.PRODUCTS.DETAIL(p.slug),
      editHref: PATH.ADMIN.INVENTORY,
      urls: [p.img, ...(p.images ?? [])].filter((u): u is string => !!u),
    })),
    ...categories.data.map((c) => ({
      kind: "category" as const,
      title: c.name,
      urls: c.image ? [c.image] : [],
    })),
  ].filter((u) => u.urls.length);
}

// Asset URL -> users whose stored URL points at the same file (query strings ignored).
export function usersOf(url: string, users: UrlImageUser[]) {
  const file = url.split("/").pop()!;
  return users
    .filter((u) => u.urls.some((s) => s.includes(file)))
    .map(({ kind, title, href, editHref }) => ({ kind, title, href, editHref }));
}
