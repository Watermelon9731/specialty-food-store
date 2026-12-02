import { CategoriesView } from "@/views/CategoriesView";
import { languageAlternates } from "@/i18n/routing";

export const revalidate = 60;

export const metadata = {
  title: "Danh Mục Đặc Sản Bình Định Chính Gốc",
  description:
    "Xem danh mục đặc sản Bình Định theo nhóm sản phẩm rõ ràng: tré, nem chả, chả ram và mực khô. Chọn nhanh đúng món bạn cần.",
  alternates: {
    canonical: "/danh-muc",
    ...languageAlternates("categories"),
  },
};

export default function CategoriesPage() {
  return <CategoriesView lang="vi" />;
}
