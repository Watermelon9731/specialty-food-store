import { AboutView } from "@/views/AboutView";
import { languageAlternates, localizedPath } from "@/i18n/routing";

export const metadata = {
  title: "About Our Handmade Tré Kitchen in Quy Nhon",
  description:
    "Bà Liên has made tré rơm by hand for over 20 years in Quy Nhon, Binh Dinh. Pork bought each morning, pounded by hand, with no borax and no preservatives.",
  alternates: {
    canonical: localizedPath("en", "about"),
    ...languageAlternates("about"),
  },
};

export default function EnAboutPage() {
  return <AboutView lang="en" />;
}
