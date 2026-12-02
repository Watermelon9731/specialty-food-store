import type { Metadata } from "next";
import { TermsView } from "@/views/TermsView";
import { languageAlternates } from "@/i18n/routing";

export const metadata: Metadata = {
  title: "Điều Khoản Sử Dụng Đặc Sản Bình Định",
  description:
    "Điều khoản sử dụng dịch vụ của Tré Bà Liên: phạm vi áp dụng, quy trình đặt hàng, thanh toán, đổi trả và trách nhiệm của các bên.",
  alternates: {
    canonical: "/dieu-khoan",
    ...languageAlternates("terms"),
  },
};

export default function TermsPage() {
  return <TermsView lang="vi" />;
}
