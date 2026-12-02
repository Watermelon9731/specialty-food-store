"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { counterpartPath } from "@/i18n/routing";
import { getDictionary } from "@/i18n";
import { useLang } from "./LangProvider";

export function LanguageSwitch() {
  const lang = useLang();
  const other = lang === "en" ? "vi" : "en";
  const qs = useSearchParams().toString();
  const href = counterpartPath(usePathname(), qs ? `?${qs}` : "", other);
  const t = getDictionary(lang).header;
  return (
    <a
      href={href}
      hrefLang={other}
      lang={other}
      aria-label={t.switchAria}
      className="px-3 py-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-[#1a3d2b] hover:bg-white rounded-full transition-all duration-200"
    >
      {t.switchLabel}
    </a>
  );
}
