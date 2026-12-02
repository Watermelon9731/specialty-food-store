"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import { CONTACT_INFO, PATH } from "@/constants/path";
import { getDictionary } from "@/i18n";
import { enContact, formatEnPhone } from "@/i18n/contact";
import { localizedPath } from "@/i18n/routing";
import { useLang } from "./LangProvider";
import { formatPhoneNumber } from "@/lib/utils";
import {
  ArrowRight,
  Ban,
  Facebook,
  ChefHat,
  House,
  Instagram,
  Leaf,
  Mail,
  MapPin,
  Phone,
  Truck,
} from "lucide-react";
import Link from "next/link";

export function Footer() {
  const lang = useLang();
  const segment = useSelectedLayoutSegment();
  if (segment === "admin") {
    return null;
  }
  const t = getDictionary(lang).footer;
  const vi = lang === "vi";
  const enPhone = enContact({ phone: process.env.NEXT_PUBLIC_EN_PHONE }).tel;
  const treHref = localizedPath(lang, "tre");
  const productsHref = localizedPath(lang, "products");
  const SHOP_LINKS = [
    { href: treHref, label: t.shop.tre, highlight: true },
    { href: productsHref, label: t.shop.products, highlight: false },
    { href: localizedPath(lang, "categories"), label: t.shop.categories, highlight: false },
    // ponytail: blog is not translated yet, so hidden in EN
    ...(vi ? [{ href: PATH.BLOG.ALL, label: t.shop.blog, highlight: false }] : []),
  ];
  const INFO_LINKS = [
    { href: localizedPath(lang, "about"), label: t.info.about },
    { href: localizedPath(lang, "contact"), label: t.info.contact },
    { href: localizedPath(lang, "terms"), label: t.info.terms },
    { href: localizedPath(lang, "privacy"), label: t.info.privacy },
  ];
  const brand = getDictionary(lang).common;

  return (
    <footer className="bg-[#1a3d2b] text-white">
      {/* ── Top strip — CTA ── */}
      <div className="border-b border-white/10">
        <div className="container mx-auto px-4 max-[375px]:px-3 md:px-6 py-10 max-[375px]:py-8 md:py-12 max-w-7xl flex flex-col md:flex-row items-center md:items-center justify-between gap-6 max-[375px]:gap-5 md:gap-8 text-center md:text-left">
          <div className="max-w-xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-400 mb-2">
              {t.eyebrow}
            </p>
            <h2 className="text-2xl max-[375px]:text-xl md:text-3xl font-bold text-white leading-snug mb-2">
              {t.heading}
            </h2>
            <p className="text-emerald-200/70 text-sm max-[375px]:text-xs leading-relaxed">
              {t.sub}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0 w-full md:w-auto">
            <Link
              href={treHref}
              className="flex items-center justify-center gap-2 bg-amber-300 hover:bg-amber-400 text-amber-950 hover:text-amber-100 font-bold px-7 max-[375px]:px-5 h-12 max-[375px]:h-11 rounded-full text-sm max-[375px]:text-xs transition-all duration-200 shadow-lg hover:scale-105 group w-full sm:w-auto"
            >
              {t.ctaTre}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href={productsHref}
              className="flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold px-6 max-[375px]:px-4 h-12 max-[375px]:h-11 rounded-full text-sm max-[375px]:text-xs transition-all duration-200 border border-white/20 w-full sm:w-auto"
            >
              {t.ctaAll}
            </Link>
          </div>
        </div>
      </div>

      {/* ── Main grid ── */}
      <div className="container mx-auto px-4 max-[375px]:px-3 md:px-6 py-12 max-[375px]:py-10 md:py-16 max-w-7xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 max-[375px]:gap-6 md:gap-12">
        {/* Brand column */}
        <div className="sm:col-span-2 lg:col-span-1 space-y-6">
          <Link href={localizedPath(lang, "home")} className="flex items-center gap-3 max-[375px]:gap-2.5 group">
            <div className="bg-white/15 group-hover:bg-[#3a7851] p-2.5 max-[375px]:p-2 rounded-xl transition-all duration-200">
              <ChefHat className="h-5 w-5 max-[375px]:h-4 max-[375px]:w-4 text-white" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-bold text-xl max-[375px]:text-lg tracking-tight">
                {brand.brand}
              </span>
              <span className="text-[10px] max-[375px]:text-[9px] text-emerald-400 font-semibold tracking-[0.15em] uppercase">
                {brand.tagline}
              </span>
            </div>
          </Link>

          <p className="text-emerald-100/70 text-sm max-[375px]:text-xs leading-relaxed max-w-xs">
            {t.blurb}
          </p>

          {/* Contact info */}
          <div className="space-y-3 text-sm max-[375px]:text-xs">
            {vi ? (
              <a
                href={`tel:${CONTACT_INFO.PHONE_CODE}${CONTACT_INFO.PHONE}`}
                className="flex items-center gap-2.5 text-emerald-200/80 hover:text-emerald-300 transition-colors group"
              >
                <Phone className="w-4 h-4 text-emerald-500 shrink-0" />
                {CONTACT_INFO.PHONE_CODE} {formatPhoneNumber(CONTACT_INFO.PHONE)}
              </a>
            ) : (
              <>
                {enPhone && (
                  <a
                    href={enPhone}
                    className="flex items-center gap-2.5 text-emerald-200/80 hover:text-emerald-300 transition-colors group"
                  >
                    <Phone className="w-4 h-4 text-emerald-500 shrink-0" />
                    {formatEnPhone(enPhone.slice(4))}
                  </a>
                )}
                <a
                  href={`mailto:${CONTACT_INFO.EMAIL}`}
                  className="flex items-center gap-2.5 text-emerald-200/80 hover:text-emerald-300 transition-colors group"
                >
                  <Mail className="w-4 h-4 text-emerald-500 shrink-0" />
                  {CONTACT_INFO.EMAIL}
                </a>
              </>
            )}
            {/* <a
              href={`mailto:${CONTACT_INFO.EMAIL}`}
              className="flex items-center gap-2.5 text-emerald-200/80 hover:text-emerald-300 transition-colors group"
            >
              <Mail className="w-4 h-4 text-emerald-500 shrink-0" />
              {CONTACT_INFO.EMAIL}
            </a> */}
            <div className="flex items-start gap-2.5 text-emerald-200/80">
              <MapPin className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>{t.address}</span>
            </div>
          </div>

          {/* Social icons (Vietnamese channels, VI only) */}
          {vi && <div className="flex items-center gap-3 pt-2">
            <a
              href={CONTACT_INFO.FACEBOOK}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="h-9 w-9 rounded-full bg-white/10 hover:bg-[#1877F2] flex items-center justify-center text-white transition-all duration-200 hover:scale-110"
            >
              <Facebook className="w-4 h-4" />
            </a>
            <a
              href="#"
              aria-label="Instagram"
              className="h-9 w-9 rounded-full bg-white/10 hover:bg-[#3a7851] flex items-center justify-center text-white transition-all duration-200 hover:scale-110"
            >
              <Instagram className="w-4 h-4" />
            </a>
            <a
              href={CONTACT_INFO.ZALO}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Zalo"
              className="h-9 w-9 rounded-full bg-white/10 hover:bg-[#0068FF] flex items-center justify-center text-white transition-all duration-200 hover:scale-110"
            >
              <span className="text-[10px] font-bold">Zalo</span>
            </a>
          </div>}
        </div>

        {/* Cửa hàng */}
        <div>
          <h3 className="text-xs max-[375px]:text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-400 mb-6 max-[375px]:mb-4">
            {t.shopTitle}
          </h3>
          <ul className="space-y-3">
            {SHOP_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`text-sm max-[375px]:text-xs transition-colors flex items-center gap-1.5 group ${
                    link.highlight
                      ? "text-amber-300 hover:text-amber-200 font-semibold"
                      : "text-emerald-100/70 hover:text-white"
                  }`}
                >
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity text-emerald-400">
                    →
                  </span>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Thông tin */}
        <div>
          <h3 className="text-xs max-[375px]:text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-400 mb-6 max-[375px]:mb-4">
            {t.infoTitle}
          </h3>
          <ul className="space-y-3">
            {INFO_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm max-[375px]:text-xs text-emerald-100/70 hover:text-white transition-colors flex items-center gap-1.5 group"
                >
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity text-emerald-400">
                    →
                  </span>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Cam kết */}
        <div>
          <h3 className="text-xs max-[375px]:text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-400 mb-6 max-[375px]:mb-4">
            {t.pledgeTitle}
          </h3>
          <div className="space-y-4">
            {[
              { emoji: <Ban className="w-4 h-4" />, text: t.pledges[0] },
              { emoji: <Leaf className="w-4 h-4" />, text: t.pledges[1] },
              { emoji: <House className="w-4 h-4" />, text: t.pledges[2] },
              { emoji: <Truck className="w-4 h-4" />, text: t.pledges[3] },
            ].map((item) => (
              <div key={item.text} className="flex items-start gap-3">
                <span className="text-base leading-none mt-0.5 shrink-0">
                  {item.emoji}
                </span>
                <p className="text-sm max-[375px]:text-xs text-emerald-100/70 leading-relaxed">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Bottom bar ── */}
      <div className="border-t border-white/10">
        <div className="container mx-auto px-4 max-[375px]:px-3 md:px-6 py-5 max-[375px]:py-4 max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs max-[375px]:text-[11px] text-emerald-400/60 text-center sm:text-left">
          <p>
            © {new Date().getFullYear()}
            {t.copyright}
          </p>
          {vi && (
            <Link href={localizedPath("en", "home")} hrefLang="en" className="hover:text-white transition-colors">
              English
            </Link>
          )}
        </div>
      </div>
    </footer>
  );
}
