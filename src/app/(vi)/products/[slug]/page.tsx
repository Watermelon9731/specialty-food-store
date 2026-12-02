import {
  getProductBySlugService,
} from "@/server/products/service";
import { ProductDetailView, sanitizeProductDescription } from "@/views/ProductDetailView";
import { isEnIndexable } from "@/i18n/product";
import { languageAlternates } from "@/i18n/routing";

import type { Metadata } from "next";

export const revalidate = 60;
// Layout template appends " | Tré Bà Liên" (15 chars); keep the rest ≤45 so SERPs show ~60.
const TITLE_MAX = 45;

function buildProductTitle(name: string, priceText: string | null) {
  const base = /bình định/i.test(name) ? name : `${name} Bình Định`;
  const candidates = priceText
    ? [`${base} Chính Gốc – ${priceText}`, `${base} – ${priceText}`]
    : [];
  return candidates.find((t) => t.length <= TITLE_MAX) ?? `${base} Chính Gốc`;
}

// ponytail: hand-written meta for pages with GSC traffic; move to DB columns if this grows past a few.
const PRODUCT_SEO: Record<
  string,
  (p: { price: string | null; shelfLifeDays?: number | null }) => { title?: string; description?: string }
> = {
  "cha-the-binh-dinh": ({ price, shelfLifeDays }) => {
    const facts = [
      price && `chỉ ${price}`,
      shelfLifeDays && `hạn dùng ${shelfLifeDays} ngày`,
      "giao toàn quốc",
    ]
      .filter(Boolean)
      .join(", ");
    return {
      description: `Chả thẻ Bình Định gói lá chuối, giòn dai, thơm tiêu sọ, không chất bảo quản. ${facts.charAt(0).toUpperCase()}${facts.slice(1)}. Đặt ngay tại Tré Bà Liên!`,
    };
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const resolvedParams = await params;
  const product = await getProductBySlugService(resolvedParams.slug);

  if (!product) {
    return {
      title: "Sản phẩm không tìm thấy",
    };
  }

  const cleanedDescription = sanitizeProductDescription(product.description);
  const priceText =
    product.isMarketPrice || Number(product.pricePerUnit) < 1000
      ? null
      : `${Number(product.pricePerUnit).toLocaleString("vi-VN")}đ/${product.unitType}`;
  const override = PRODUCT_SEO[resolvedParams.slug]?.({
    price: priceText,
    shelfLifeDays: product.shelfLifeDays,
  });

  return {
    title: override?.title ?? buildProductTitle(product.name, priceText),
    description:
      override?.description ||
      cleanedDescription ||
      `${product.name} đặc sản Bình Định làm thủ công, đóng gói lạnh và giao toàn quốc. Liên hệ Tré Bà Liên để đặt hàng nhanh.`,
    alternates: {
      canonical: `/san-pham/${resolvedParams.slug}`,
      ...(isEnIndexable(product) ? languageAlternates("productDetail", resolvedParams.slug) : {}),
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return <ProductDetailView lang="vi" slug={(await params).slug} />;
}
