import { HomeView } from "@/views/HomeView";
import { languageAlternates, localizedPath } from "@/i18n/routing";

export const revalidate = 60;

export const metadata = {
  description:
    "Handmade tré rơm, nem chả, chả ram and dried squid from a home kitchen in Quy Nhon, Binh Dinh. No borax, no preservatives. Cold-packed, shipped across Vietnam.",
  alternates: {
    canonical: localizedPath("en", "home"),
    ...languageAlternates("home"),
  },
};

export default function EnHomePage() {
  return <HomeView lang="en" />;
}
