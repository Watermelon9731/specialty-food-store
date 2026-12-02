import { AboutView } from "@/views/AboutView";
import { languageAlternates } from "@/i18n/routing";

export const metadata = {
  title: "Về bếp tré thủ công ở Quy Nhơn",
  description:
    "Bà Liên làm tré rơm thủ công hơn 20 năm ở Quy Nhơn, Bình Định. Thịt lấy mỗi sáng, giã tay, không hàn the, không chất bảo quản.",
  alternates: {
    canonical: "/gioi-thieu",
    ...languageAlternates("about"),
  },
};

export default function AboutPage() {
  return <AboutView lang="vi" />;
}
