import type { Metadata } from "next";
import { PrivacyView } from "@/views/PrivacyView";
import { languageAlternates } from "@/i18n/routing";

export const metadata: Metadata = {
  title: "Chính Sách Bảo Mật Thông Tin Cá Nhân",
  description:
    "Chính sách bảo mật của Tré Bà Liên về thu thập, sử dụng, lưu trữ và bảo vệ thông tin cá nhân khi khách hàng đặt hàng hoặc liên hệ.",
  alternates: {
    canonical: "/chinh-sach-bao-mat",
    ...languageAlternates("privacy"),
  },
};

export default function PrivacyPage() {
  return <PrivacyView lang="vi" />;
}
