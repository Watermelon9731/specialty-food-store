"use client";

import type { ComponentProps, MouseEvent } from "react";
import { useSearchParams } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";
import { ProductGrid } from "@/components/product/ProductGrid";
import { Badge } from "@/components/ui/badge";
import { localizedPath } from "@/i18n/routing";
import { getDictionary } from "@/i18n";
import { fmt } from "@/i18n/units";
import { useLang } from "@/components/layout/LangProvider";
import { slugifyCategory } from "@/lib/utils";

type CatalogProduct = ComponentProps<typeof ProductGrid>["products"][number] & {
  categorySlug: string;
};

const PILL =
  "shrink-0 px-4 max-[375px]:px-3 py-1.5 max-[375px]:py-1 rounded-full text-sm max-[375px]:text-xs font-semibold transition-all duration-150";
const PILL_ACTIVE = "bg-[#1a3d2b] text-white shadow-sm";
const PILL_IDLE =
  "bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-[#1a3d2b]";

// Lọc ngay trên client: đổi URL bằng history.pushState (Next đồng bộ useSearchParams),
// không điều hướng RSC → 0 request mỗi lần đổi filter. Data đã đủ từ server.
// ponytail: lọc toàn bộ list trên client, chuyển sang query theo category khi catalog lên vài trăm sp.
function selectCategory(e: MouseEvent<HTMLAnchorElement>) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  e.preventDefault();
  window.history.pushState(null, "", e.currentTarget.getAttribute("href"));
}

export function ProductCatalog({
  products,
  categories,
}: {
  products: CatalogProduct[];
  categories: { id: string; name: string; slug: string }[];
}) {
  const lang = useLang();
  const t = getDictionary(lang).products;
  const listPath = localizedPath(lang, "products");
  const searchParams = useSearchParams();
  const rawCategory = searchParams.get("category");
  const activeCategory =
    rawCategory && rawCategory !== "all" ? slugifyCategory(rawCategory) : "all";
  const searchQuery = searchParams.get("q")?.toLowerCase() ?? "";

  const filtered = products.filter(
    (p) =>
      (activeCategory === "all" || p.categorySlug === activeCategory) &&
      (!searchQuery || p.name.toLowerCase().includes(searchQuery)),
  );
  const activeLabel =
    activeCategory === "all"
      ? t.allProducts
      : (categories.find((c) => c.slug === activeCategory)?.name ??
        activeCategory);

  return (
    <>
      {/* ── Sticky filter bar ── */}
      <div className="sticky top-16 max-[375px]:top-[58px] md:top-[68px] z-40 bg-white/90 backdrop-blur-md border-b border-slate-100 shadow-sm">
        <div className="container mx-auto max-w-7xl px-4 max-[375px]:px-3 md:px-6 py-3 max-[375px]:py-2.5 flex items-center gap-3 max-[375px]:gap-2 overflow-x-auto no-scrollbar">
          <SlidersHorizontal className="w-4 h-4 max-[375px]:w-3.5 max-[375px]:h-3.5 text-slate-500 shrink-0" />
          <a
            href={listPath}
            onClick={selectCategory}
            aria-current={activeCategory === "all" ? "page" : undefined}
            className={`${PILL} ${activeCategory === "all" ? PILL_ACTIVE : PILL_IDLE}`}
          >
            {t.all}
          </a>
          {categories.map((cat) => (
            <a
              key={cat.id}
              href={`${listPath}?category=${cat.slug}`}
              onClick={selectCategory}
              aria-current={activeCategory === cat.slug ? "page" : undefined}
              className={`${PILL} ${activeCategory === cat.slug ? PILL_ACTIVE : PILL_IDLE}`}
            >
              {cat.name}
            </a>
          ))}
        </div>
      </div>

      {/* ── Results ── */}
      <div className="container mx-auto max-w-7xl px-4 max-[375px]:px-3 md:px-6 py-10 max-[375px]:py-7">
        <div className="flex items-center justify-between mb-8 max-[375px]:mb-6">
          <div className="flex items-center gap-3">
            <h2 className="text-lg max-[375px]:text-base font-bold text-slate-900">
              {activeLabel}
            </h2>
            <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 rounded-full font-semibold">
              {fmt(t.count, { n: filtered.length })}
            </Badge>
          </div>
        </div>
        <ProductGrid products={filtered} />
      </div>
    </>
  );
}
