import { TreView } from "@/views/TreView";
import { languageAlternates, localizedPath } from "@/i18n/routing";

export const metadata = {
  title: "Vietnamese Fermented Pork (Tré) from Binh Dinh",
  description:
    "Handmade Vietnamese fermented pork (tré) from Binh Dinh, fermented naturally in guava leaves. No borax, no preservatives. Straw-tied or jarred, shipped chilled.",
  alternates: {
    canonical: localizedPath("en", "tre"),
    ...languageAlternates("tre"),
  },
};

export default function EnTrePage() {
  return <TreView lang="en" />;
}
