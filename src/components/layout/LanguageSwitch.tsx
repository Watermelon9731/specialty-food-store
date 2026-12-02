"use client";

import { Suspense, useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { counterpartPath } from "@/i18n/routing";
import { getDictionary } from "@/i18n";
import { useLang } from "./LangProvider";

function SwitchLink({ search }: { search: string }) {
  const lang = useLang();
  const other = lang === "en" ? "vi" : "en";
  const pathname = usePathname();
  const href = counterpartPath(pathname, search, other);
  // Pages with a real translation (blog posts) announce it as a hreflang link; prefer that over the static route map.
  const ref = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const h = document
      .querySelector(`link[rel="alternate"][hreflang="${other}"]`)
      ?.getAttribute("href");
    if (!ref.current) return;
    // Always assign so a stale translated link never survives client-side navigation.
    try {
      ref.current.href = h ? new URL(h, location.href).pathname : href;
    } catch {
      ref.current.href = href;
    }
  }, [pathname, href, other]);
  const t = getDictionary(lang).header;
  return (
    <a
      ref={ref}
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

function WithSearch() {
  const qs = useSearchParams().toString();
  return <SwitchLink search={qs ? `?${qs}` : ""} />;
}

// useSearchParams needs a Suspense boundary on static pages; the fallback keeps the link in static HTML.
export function LanguageSwitch() {
  return (
    <Suspense fallback={<SwitchLink search="" />}>
      <WithSearch />
    </Suspense>
  );
}
