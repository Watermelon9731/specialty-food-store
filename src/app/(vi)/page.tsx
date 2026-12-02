import type { Metadata } from "next";
import { HomeView } from "@/views/HomeView";
import { BASE_OPEN_GRAPH } from "@/constants/seo";
import { languageAlternates } from "@/i18n/routing";

export const revalidate = 60;

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
    ...languageAlternates("home"),
  },
  openGraph: {
    ...BASE_OPEN_GRAPH,
    type: "website",
    title: "Tré Bà Liên | Đặc sản Tré Rơm Bình Định Chính Gốc",
    description:
      "Thưởng thức tinh hoa ẩm thực Xứ Nẫu với Tré rơm Bình Định làm thủ công. Không hàn the, không chất bảo quản. Giao hàng toàn quốc.",
    url: "/",
  },
};

export default function Home() {
  return <HomeView lang="vi" />;
}
