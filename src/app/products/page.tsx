import { getProductsService } from "@/server/products/service";
import { getCategoriesService } from "@/server/categories/service";
import { ProductCatalog } from "@/components/product/ProductCatalog";
import { ChefHat } from "lucide-react";
import { connection } from "next/server";
import { slugifyCategory } from "@/lib/utils";

export const metadata = {
  title: "Đặc Sản Bình Định Chính Gốc",
  description:
    "Khám phá tré, nem chả, chả ram và mực khô Bình Định làm thủ công, đóng gói lạnh cẩn thận. Xem sản phẩm và đặt hàng nhanh hôm nay.",
  alternates: {
    canonical: "/san-pham",
  },
};

export default async function ProductsPage() {
  // Dynamic để SSR đúng ?category= (useSearchParams trong ProductCatalog); lọc làm ở client.
  await connection();
  const [allProducts, categories] = await Promise.all([
    getProductsService(),
    getCategoriesService(),
  ]);

  const products = allProducts.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    pricePerUnit: Number(p.pricePerUnit),
    unitType: p.unitType,
    stockQuantity: p.stockQuantity,
    origin: p.origin,
    category: p.ProductCategory?.[0]?.Category
      ? { name: p.ProductCategory[0].Category.name }
      : undefined,
    categorySlug: slugifyCategory(p.ProductCategory?.[0]?.Category?.name ?? ""),
    note: p.note,
    img: p.img,
    isMarketPrice: p.isMarketPrice,
  }));
  const categoryOptions = categories.map((cat) => ({
    id: cat.id,
    name: cat.name,
    slug: slugifyCategory(cat.name),
  }));

  return (
    <div className="min-h-screen bg-[#f8f7f4]">
      {/* ── Page hero ── */}
      <div className="bg-[#1a3d2b] text-white py-16 max-[375px]:py-12 px-4 max-[375px]:px-3 md:px-6 relative overflow-hidden">
        {/* Dot texture */}
        <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] bg-size-[24px_24px] pointer-events-none" />
        <div className="container mx-auto max-w-7xl relative z-10">
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-widest mb-4">
            <ChefHat className="w-4 h-4" />
            Tré Bà Liên
          </div>
          <h1 className="text-4xl max-[375px]:text-3xl md:text-5xl font-bold mb-4 max-[375px]:mb-3 leading-tight">
            Tất cả sản phẩm
          </h1>
          <p className="text-emerald-200/80 text-lg max-[375px]:text-sm max-w-xl">
            Khám phá đầy đủ bộ sưu tập đặc sản thủ công từ vùng đất Xứ Nẫu: tré
            rơm, mực khô, nem chả và gia vị truyền thống.
          </p>
        </div>
      </div>

      <ProductCatalog products={products} categories={categoryOptions} />
    </div>
  );
}
