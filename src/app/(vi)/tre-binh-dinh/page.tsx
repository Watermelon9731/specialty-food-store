import { TreView } from "@/views/TreView";
import { languageAlternates } from "@/i18n/routing";

export const metadata = {
  title: "Tré Bình Định Chính Gốc Làm Thủ Công",
  description:
    "Tré rơm Bình Định làm thủ công, lên men tự nhiên bằng lá ổi, không hàn the và không chất bảo quản. Liên hệ để đặt hàng nhanh.",
  alternates: {
    canonical: "/tre-binh-dinh",
    ...languageAlternates("tre"),
  },
};

export default function TrePage() {
  return <TreView lang="vi" />;
}
