import { TermsView } from "@/views/TermsView";
import { languageAlternates, localizedPath } from "@/i18n/routing";

export const metadata = {
  title: "Terms of Use for Orders, Payment and Returns",
  description:
    "Terms of use for Tré Bà Liên: scope, ordering and payment, returns, and the responsibilities of customers and of the shop. Last updated April 1, 2026.",
  alternates: {
    canonical: localizedPath("en", "terms"),
    ...languageAlternates("terms"),
  },
};

export default function EnTermsPage() {
  return <TermsView lang="en" />;
}
