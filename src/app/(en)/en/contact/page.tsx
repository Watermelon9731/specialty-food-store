import { ContactView } from "@/views/ContactView";
import { languageAlternates, localizedPath } from "@/i18n/routing";

export const metadata = {
  title: "Contact Us to Order Binh Dinh Specialties",
  description:
    "Contact Tré Bà Liên to order Binh Dinh specialties. Get help choosing, ask about large orders and nationwide delivery, and find our order hours and address.",
  alternates: {
    canonical: localizedPath("en", "contact"),
    ...languageAlternates("contact"),
  },
};

export default function EnContactPage() {
  return <ContactView lang="en" />;
}
