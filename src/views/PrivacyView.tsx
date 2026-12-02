import { getDictionary } from "@/i18n";
import type { Lang } from "@/i18n/routing";
import { LegalView } from "./LegalView";

export function PrivacyView({ lang }: { lang: Lang }) {
  return <LegalView t={getDictionary(lang).privacy} />;
}
