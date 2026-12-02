import { PrivacyView } from "@/views/PrivacyView";
import { languageAlternates, localizedPath } from "@/i18n/routing";

export const metadata = {
  title: "Privacy Policy for Orders and Customer Data",
  description:
    "Privacy policy for Tré Bà Liên: what personal information we collect for orders, how we use, store and protect it, and customers’ rights over their data.",
  alternates: {
    canonical: localizedPath("en", "privacy"),
    ...languageAlternates("privacy"),
  },
};

export default function EnPrivacyPage() {
  return <PrivacyView lang="en" />;
}
