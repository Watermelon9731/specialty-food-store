import { ProductsView } from "@/views/ProductsView";
import { languageAlternates } from "@/i18n/routing";

export const metadata = {
  title: "Đặc Sản Bình Định Chính Gốc",
  description:
    "Khám phá tré, nem chả, chả ram và mực khô Bình Định làm thủ công, đóng gói lạnh cẩn thận. Xem sản phẩm và đặt hàng nhanh hôm nay.",
  alternates: {
    canonical: "/san-pham",
    ...languageAlternates("products"),
  },
};

export default function ProductsPage() {
  return <ProductsView lang="vi" />;
}
