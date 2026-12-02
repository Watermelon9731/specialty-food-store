import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CONTACT_INFO } from "@/constants/path";
import {
  ArrowRight,
  CheckCircle2,
  ChefHat,
  FacebookIcon,
  Leaf,
  MapPin,
  PackageCheck,
  Quote,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import ZaloIcon from "@/components/icons/ZaloIcon";
import Image from "next/image";
import { getDictionary, type Dictionary } from "@/i18n";
import { localizedPath, type Lang } from "@/i18n/routing";
import { fmt } from "@/i18n/units";
import { rich } from "@/i18n/rich";
import { EnContactButtons } from "@/components/EnContactButtons";

// ─── Product variants ─────────────────────────────────────────────────────────
// Shared by both languages: slug, price (VND) and highlight live here; name, weight and badge
// come from the dictionary (tre.variants[slug]).
// TODO(owner): confirm 750g vs 1kg for the rơm combo (VN page shows ~750g).
const TRE_ROM = [
  { slug: "tre-rom-binh-dinh", price: 40000, highlight: true },
  { slug: "combo-tre-rom-5-cay", price: 180000, highlight: false },
];

const TRE_HU = [
  { slug: "tre-hu-binh-dinh", price: 150000, highlight: true },
  { slug: "combo-tre-hu-2-hu", price: 280000, highlight: false },
];

const money = (n: number, lang: Lang, cur: string) =>
  `${n.toLocaleString(lang === "vi" ? "vi-VN" : "en-US")} ${cur}`;

// ─── Process steps (icons; text comes from the dictionary) ───────────────────
const PROCESS_ICONS = [
  <Search key="s" className="w-6 h-6" />,
  <ChefHat key="c" className="w-6 h-6" />,
  <Leaf key="l" className="w-6 h-6" />,
  <Truck key="t" className="w-6 h-6" />,
];

// ─── Reviews ─────────────────────────────────────────────────────────────────
const REVIEWS = [
  {
    name: "Nguyễn Thuỳ Linh",
    city: "TP. Hồ Chí Minh",
    text: "Đặt thử một lần vì tò mò, giờ cứ 2 tuần là order lại. Tré rơm ở đây chua vừa, dai giòn, hoàn toàn khác với loại ngoài chợ.",
    avatar: "L",
  },
  {
    name: "Trần Minh Khoa",
    city: "Hà Nội",
    text: "Mua về làm quà biếu, cả nhà ăn mê. Mùi thơm của lá ổi rất đặc trưng, vị không bị gắt như nhiều nơi khác.",
    avatar: "K",
  },
  {
    name: "Phạm Thị Thu",
    city: "Đà Nẵng",
    text: "Người Bình Định ăn tré cả đời nhưng mua ở đây vẫn thấy đúng vị nhất, giống y hệt bà ngoại tự làm hồi nhỏ.",
    avatar: "T",
  },
];

// ─── Product JSON-LD (prices from the variant lists above) ─────────────────────
const IMG_BASE = "https://oepinbezzuykjqxxdrzn.supabase.co/storage/v1/object/public/tre-ba-lien";
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "https://trebinhdinh.com";

function buildSchema(lang: Lang, t: Dictionary["tre"]) {
  const products = [
    ...TRE_ROM.map((v) => ({ ...v, image: `${IMG_BASE}/tre-cay.jpg` })),
    ...TRE_HU.map((v) => ({ ...v, image: `${IMG_BASE}/tre-hu.jpg` })),
  ].map((v) => {
    const vt = t.variants[v.slug];
    return {
      "@context": "https://schema.org",
      "@type": "Product",
      name: vt.name,
      description: fmt(t.productDesc, { name: vt.name, weight: vt.weight }),
      image: v.image,
      ...(lang === "en" ? { inLanguage: "en" } : {}),
      brand: { "@type": "Brand", name: "Tré Bà Liên" },
      offers: {
        "@type": "Offer",
        url: `${BASE_URL}${localizedPath(lang, "productDetail", v.slug)}`,
        priceCurrency: "VND",
        price: String(v.price),
        seller: { "@type": "Organization", name: "Tré Bà Liên" },
      },
    };
  });
  if (lang === "vi") return products;
  return [
    ...products,
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      inLanguage: "en",
      mainEntity: t.faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];
}

export function TreView({ lang }: { lang: Lang }) {
  const t = getDictionary(lang).tre;
  const en = lang === "en";
  const cur = t.currency;
  const productSchema = buildSchema(lang, t);
  const waFor = (slug: string) => fmt(t.orderWa, { name: t.variants[slug].name });
  const genericWa = getDictionary("en").contactWidget.waText;
  return (
    <div className="flex flex-col min-h-screen bg-[#f8f7f4] text-slate-800 overflow-hidden selection:bg-emerald-200">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema).replace(/</g, "\\u003c") }}
      />
      {/* ══════════════════════════════════════════════════
          1. HERO — Split editorial layout
      ══════════════════════════════════════════════════ */}
      <section className="relative min-h-[80vh] md:min-h-[90vh] flex items-center px-4 md:px-6 overflow-hidden bg-[#f8f7f4]">
        {/* Texture */}
        <div className="absolute inset-0 bg-[radial-gradient(#d6d3c8_1px,transparent_1px)] bg-size-[28px_28px] opacity-50 pointer-events-none" />
        {/* Blobs */}
        <div className="absolute top-1/4 right-0 w-[600px] h-[600px] bg-amber-100/40 rounded-full blur-[120px] translate-x-1/2 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-emerald-50/60 rounded-full blur-[100px] -translate-x-1/3 translate-y-1/3 pointer-events-none" />

        <div className="container mx-auto max-w-7xl relative z-10 grid md:grid-cols-2 gap-12 items-center py-24 md:py-0">
          {/* ── Left: copy ── */}
          <div className="flex flex-col items-start">
            <div className="flex items-center gap-2 bg-white/70 backdrop-blur-sm border border-amber-200/60 rounded-full px-4 py-2 mb-8 shadow-sm">
              <MapPin className="w-4 h-4 text-amber-700" />
              <span className="text-sm font-semibold text-amber-700">
                {t.badge}
              </span>
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-slate-900 leading-[1.06] mb-6">
              {t.h1a}{" "}
              <span className="relative inline-block">
                <span className="relative z-10 text-[#3a7851]">{t.h1b}</span>
                <svg
                  className="absolute -bottom-2 left-0 w-full"
                  viewBox="0 0 300 12"
                  fill="none"
                >
                  <path
                    d="M2 8 C 60 2, 160 10, 298 6"
                    stroke="#3a7851"
                    strokeWidth="3"
                    strokeLinecap="round"
                    opacity="0.4"
                  />
                </svg>
              </span>
              <br />
              {t.h1c}
            </h1>

            <p className="text-base sm:text-lg md:text-xl text-slate-600 mb-10 max-w-lg leading-relaxed">
              {rich(t.lead, "text-slate-800")}
            </p>

            <div className="flex flex-wrap gap-4 mb-12">
              {en ? (
                <EnContactButtons primaryOnly text={genericWa} className="w-full sm:w-auto" />
              ) : (
              <a
                href={CONTACT_INFO.ZALO}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto"
              >
                <Button
                  size="lg"
                  className="h-14 px-8 rounded-full bg-[#0068FF] hover:bg-[#0055d4] text-white text-base font-semibold shadow-lg shadow-[#0068FF]/25 hover:-translate-y-0.5 transition-all duration-200 gap-2 w-full sm:w-auto"
                >
                  <ZaloIcon /> Đặt mua qua Zalo
                </Button>
              </a>
              )}
              <Link href="#story" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="outline"
                  className="h-14 px-8 rounded-full border-slate-300 text-slate-700 hover:bg-white hover:border-[#3a7851] hover:text-[#3a7851] text-base font-semibold transition-all duration-200 bg-white/60 backdrop-blur-sm w-full sm:w-auto"
                >
                  {t.story}
                </Button>
              </Link>
              {!en && (
                <Link
                  href={localizedPath("en", "tre")}
                  hrefLang="en"
                  className="self-center text-sm font-semibold text-slate-500 underline underline-offset-4 hover:text-[#3a7851]"
                >
                  English
                </Link>
              )}
            </div>

            {/* Trust strip */}
            <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-6 sm:pt-8 border-t border-slate-200/60 w-full">
              {t.trust.map((s) => (
                <div key={s.label}>
                  <p className="text-2xl font-bold text-[#3a7851]">{s.value}</p>
                  <p className="text-sm text-slate-500 font-medium">
                    {s.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* ── Right: visual collage ── */}
          <div className="relative hidden md:flex items-center justify-center">
            {/* Main card */}
            <div className="w-[360px] h-[480px] bg-linear-to-br from-amber-50 to-emerald-100 rounded-[2.5rem] shadow-2xl shadow-amber-900/15 overflow-hidden flex flex-col items-center justify-end pb-10 relative border border-amber-100">
              <Image
                src="https://oepinbezzuykjqxxdrzn.supabase.co/storage/v1/object/public/tre-ba-lien/tre-cay.jpg"
                alt={t.heroAlt}
                fill
                sizes="(max-width: 768px) 100vw, 360px"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="text-center absolute bottom-16 left-1/3 z-10">
                <div className="bg-black/40 p-4 rounded-2xl w-[220px] mx-auto">
                  <p className="text-white font-bold text-md drop-shadow">
                    {t.heroName}
                  </p>
                  <p className="text-emerald-200 text-sm mt-1">
                    {t.place}
                  </p>
                </div>
              </div>
            </div>

            {/* Floating ingredient chip */}
            <div className="absolute top-8 -right-4 bg-white rounded-2xl p-4 shadow-xl border border-slate-100 flex items-center gap-3">
              <div className="h-10 w-10 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-700">
                <Leaf className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-slate-900 text-sm">{t.leafChip}</p>
                <p className="text-slate-500 text-xs">{t.leafChipSub}</p>
              </div>
            </div>

            {/* Small product card */}
            <div className="absolute -bottom-4 -left-6 w-[220px] h-[388px] bg-linear-to-br from-[#1a3d2b] to-[#2a5c3e] rounded-[1.5rem] shadow-xl overflow-hidden flex flex-col items-center justify-end pb-6 border-4 border-white">
              <Image
                src="https://oepinbezzuykjqxxdrzn.supabase.co/storage/v1/object/public/tre-ba-lien/tre-hu.jpg"
                alt={t.jarAlt}
                fill
                sizes="(max-width: 768px) 100vw, 220px"
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="text-center absolute bottom-4 left-1/2 -translate-x-1/2 z-10">
                <div className="bg-black/40 p-4 rounded-2xl w-[180px] mx-auto">
                  <p className="text-white font-bold text-md drop-shadow">
                    {t.jarName}
                  </p>
                  <p className="text-emerald-200 text-sm mt-1">
                    {t.jarSub}
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════
          2. WHAT IS TRÉ — Origin + identity
      ══════════════════════════════════════════════════ */}
      <section className="py-24 bg-white px-4 md:px-6">
        <div className="container mx-auto max-w-6xl">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            {/* Visual */}
            <div className="relative">
              <div className="aspect-square max-w-md mx-auto bg-linear-to-br from-amber-50 to-orange-100 rounded-[3rem] overflow-hidden shadow-2xl ring-1 ring-amber-200/40 flex items-center justify-center">
                <div className="text-center">
                  <Image
                    src={
                      "https://oepinbezzuykjqxxdrzn.supabase.co/storage/v1/object/public/tre-ba-lien/tre-ruot.jpg"
                    }
                    fill
                    alt={t.whatAlt}
                    sizes="(max-width: 768px) 100vw, 512px"
                    loading="lazy"
                    className="object-cover rounded-2xl"
                  />
                  <p className="text-amber-800 font-semibold text-sm mt-4 px-4">
                    {t.whatCaption}
                  </p>
                </div>
              </div>
              {/* Floating fact */}
              <div className="absolute -bottom-6 right-0 md:-right-8 bg-[#1a3d2b] text-white p-5 rounded-2xl shadow-2xl max-w-[200px]">
                <p className="text-emerald-400 text-xs font-semibold uppercase tracking-widest mb-1">
                  {t.originLabel}
                </p>
                <p className="font-bold text-base leading-tight">
                  {t.originTitle}
                </p>
                <p className="text-emerald-300 text-xs mt-1">{t.originSub}</p>
              </div>
            </div>

            {/* Copy */}
            <div>
              <Badge className="bg-amber-50 text-amber-700 border-amber-200 mb-5 rounded-full px-4 py-1.5">
                <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                {t.whatBadge}
              </Badge>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 leading-tight mb-6">
                {t.whatH2a}
                <br />
                <span className="text-[#3a7851]">{t.whatH2b}</span>
              </h2>
              <div className="space-y-4 text-slate-600 leading-relaxed">
                <p>{rich(t.whatP1, "text-slate-800")}</p>
                <p>{rich(t.whatP2, "text-slate-800")}</p>
                <p>{rich(t.whatP3, "text-slate-800")}</p>
              </div>
              <div className="flex flex-wrap gap-3 mt-8">
                {t.whatTags.map((tag) => (
                  <span
                    key={tag}
                    className="flex items-center gap-1.5 text-sm font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full px-4 py-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════
          3. STORY — Dark editorial block
      ══════════════════════════════════════════════════ */}
      <section
        id="story"
        className="bg-[#1a3d2b] text-white py-24 overflow-hidden relative"
      >
        <div className="absolute top-0 right-0 translate-x-1/3 -translate-y-1/3 opacity-5 pointer-events-none">
          <Leaf className="w-[500px] h-[500px]" />
        </div>

        <div className="container mx-auto px-4 md:px-6 max-w-6xl relative z-10">
          <div className="grid md:grid-cols-2 gap-20 items-center">
            {/* Image */}
            <div className="relative">
              <div className="aspect-4/5 bg-[#2a5c3e] rounded-[2.5rem] overflow-hidden shadow-2xl ring-1 ring-white/10 flex items-center justify-center flex-col gap-4">
                <Image
                  src="https://oepinbezzuykjqxxdrzn.supabase.co/storage/v1/object/public/tre-ba-lien/chen-tre.jpg"
                  alt={t.storyAlt}
                  fill
                  sizes="(max-width: 768px) 100vw, 45vw"
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover rounded-3xl"
                />
              </div>
              {/* Stat card */}
              <div className="absolute -bottom-6 -right-4 md:-right-10 bg-white border border-white/20 text-white p-4 rounded-3xl shadow-2xl w-[250px]">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-900" />
                  <span className="font-bold text-3xl text-emerald-900">
                    20+
                  </span>
                  <div className="flex flex-col">
                    <p className="text-emerald-900 font-semibold">
                      {t.yearsLabel}
                    </p>
                    <p className="text-emerald-900 text-xs mt-1">
                      {t.place}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Text */}
            <div className="pt-8 md:pt-0">
              <Badge className="bg-white/10 text-emerald-300 border-white/10 mb-6 px-4 py-1.5 rounded-full text-xs tracking-widest uppercase font-semibold">
                {t.storyBadge}
              </Badge>
              <h2 className="text-3xl md:text-5xl font-bold mb-8 leading-[1.2]">
                {t.storyH2a}{" "}
                <span className="text-emerald-400 italic">
                  {t.storyH2b}
                </span>
              </h2>
              <div className="space-y-5 text-emerald-50/80 text-base leading-relaxed">
                <p>{rich(t.storyP1, "text-white")}</p>
                <p>{rich(t.storyP2, "text-white")}</p>
                <p>{rich(t.storyP3, "text-white")}</p>
              </div>

              <div className="mt-8 border-l-2 border-emerald-400 pl-5">
                <Quote className="w-5 h-5 text-emerald-400 mb-2" />
                <p className="text-emerald-200 italic font-medium">
                  {t.quote}
                </p>
                <p className="text-emerald-500 text-sm mt-2">
                  {t.quoteBy}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════
          4. PROCESS — Horizontal timeline
      ══════════════════════════════════════════════════ */}
      <section className="py-24 bg-[#f8f7f4] px-4 md:px-6">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-20">
            <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 mb-4 rounded-full px-4 py-1.5">
              {t.processBadge}
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              {t.processTitle}
            </h2>
            <p className="text-slate-500 text-lg">
              {t.processSub}
            </p>
          </div>
          <div className="relative grid grid-cols-1 md:grid-cols-4 gap-6 md:gap-4">
            {/* Connector */}
            <div className="hidden md:block absolute top-14 left-[15%] right-[15%] border-t-2 border-dashed border-slate-300" />
            {t.steps.map((step, idx) => (
              <div
                key={idx}
                className="relative flex flex-col items-center text-center group z-10"
              >
                <div className="w-28 h-28 bg-white border-2 border-slate-200 group-hover:border-[#3a7851] rounded-3xl flex flex-col items-center justify-center mb-5 shadow-sm group-hover:shadow-lg group-hover:shadow-emerald-900/10 transition-all duration-300">
                  <span className="text-[#3a7851] mb-1">{PROCESS_ICONS[idx]}</span>
                  <span className="text-xs font-bold text-slate-400 tracking-widest">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">
                  {step.title}
                </h3>
                <p className="text-slate-500 text-sm leading-relaxed max-w-[180px]">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════
          5. INGREDIENTS — What makes it authentic
      ══════════════════════════════════════════════════ */}
      <section className="py-24 bg-white px-4 md:px-6">
        <div className="container mx-auto max-w-6xl">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 mb-5 rounded-full px-4 py-1.5">
                <ChefHat className="w-3.5 h-3.5 mr-1.5" />
                {t.ingBadge}
              </Badge>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 leading-tight mb-6">
                {t.ingH2a}
                <br />
                <span className="text-[#3a7851]">{t.ingH2b}</span>
              </h2>
              <p className="text-slate-600 mb-8 leading-relaxed">
                {t.ingLead}
              </p>
              <div className="space-y-4">
                {t.ingredients.map((ing) => (
                  <div
                    key={ing.name}
                    className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:border-emerald-200 hover:bg-emerald-50/30 transition-colors"
                  >
                    <div>
                      <p className="font-semibold text-slate-900 text-sm">
                        {ing.name}
                      </p>
                      <p className="text-slate-500 text-xs mt-0.5">
                        {ing.note}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Commitment cards */}
            <div className="grid grid-cols-1 gap-5">
              {[
                { icon: <ShieldCheck className="h-6 w-6" />, color: "emerald" },
                { icon: <Leaf className="h-6 w-6" />, color: "teal" },
                { icon: <PackageCheck className="h-6 w-6" />, color: "emerald" },
              ].map((c, i) => ({ ...c, ...t.cards[i] })).map((card) => (
                <div
                  key={card.title}
                  className="group bg-slate-50 hover:bg-white border border-slate-100 hover:border-emerald-200 rounded-3xl p-7 transition-all duration-300 hover:shadow-xl hover:shadow-emerald-900/5 hover:-translate-y-0.5"
                >
                  <div
                    className={`h-12 w-12 rounded-2xl flex items-center justify-center mb-4 text-${card.color}-600 bg-${card.color}-50 border border-${card.color}-100 group-hover:bg-${card.color}-600 group-hover:text-black group-hover:border-transparent transition-all duration-300`}
                  >
                    {card.icon}
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">
                    {card.title}
                  </h3>
                  <p className="text-slate-500 text-sm leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════
          6. VARIANTS — Two product categories
      ══════════════════════════════════════════════════ */}
      <section className="py-24 bg-[#f8f7f4] px-4 md:px-6">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 mb-4 rounded-full px-4 py-1.5">
              <Sparkles className="w-3.5 h-3.5 mr-1.5" />
              {t.varBadge}
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3">
              {t.varH2}
            </h2>
            <p className="text-slate-500 text-lg max-w-2xl mx-auto">
              {t.varSub}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* ── Category 1: Tré Rơm ── */}
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-2xl font-bold text-slate-900">{t.romTitle}</h3>
              </div>
              <p className="text-slate-500 text-sm mb-4 leading-relaxed">
                {rich(t.romDesc, "text-slate-700")}
              </p>
              <div className="flex flex-wrap gap-2 mb-6">
                {t.romTags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200 rounded-full px-3 py-1"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <div className="space-y-4">
                {TRE_ROM.map((p) => ({ ...p, ...t.variants[p.slug] })).map((v) => (
                  <div
                    key={v.slug}
                    className={`rounded-2xl overflow-hidden border transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl ${v.highlight ? "border-[#3a7851] bg-[#1a3d2b] text-white ring-2 ring-[#3a7851]/30" : "border-slate-200 bg-white hover:border-emerald-200"}`}
                  >
                    <div className="p-6">
                      <div className="flex items-start gap-4 mb-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <h4
                              className={`text-lg font-bold ${v.highlight ? "text-white" : "text-slate-900"}`}
                            >
                              <Link
                                href={localizedPath(lang, "productDetail", v.slug)}
                                className="hover:underline"
                              >
                                {v.name}
                              </Link>
                            </h4>
                            {v.badge && (
                              <span
                                className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${v.highlight ? "bg-emerald-400/20 text-emerald-300 border border-emerald-400/30" : "bg-emerald-50 text-emerald-700 border border-emerald-200"}`}
                              >
                                {v.badge}
                              </span>
                            )}
                          </div>
                          <p
                            className={`text-sm ${v.highlight ? "text-emerald-300" : "text-slate-500"}`}
                          >
                            {v.weight}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <p
                          className={`text-2xl font-bold ${v.highlight ? "text-emerald-300" : "text-[#3a7851]"}`}
                        >
                          {money(v.price, lang, cur)}
                        </p>
                        {en ? (
                          <EnContactButtons
                            primaryOnly
                            size="sm"
                            label={t.order}
                            text={waFor(v.slug)}
                          />
                        ) : (
                          <a
                            href={CONTACT_INFO.ZALO}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Button
                              size="sm"
                              className={`rounded-full h-10 px-6 font-semibold text-sm ${v.highlight ? "bg-[#0068FF] hover:bg-[#0055d4] text-white" : "bg-[#3a7851] hover:bg-[#2f6342] text-white"}`}
                            >
                              {t.order}
                            </Button>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Category 2: Tré Hũ ── */}
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-2xl font-bold text-slate-900">{t.huTitle}</h3>
              </div>
              <p className="text-slate-500 text-sm mb-4 leading-relaxed">
                {rich(t.huDesc, "text-slate-700")}
              </p>
              <div className="flex flex-wrap gap-2 mb-6">
                {t.huTags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200 rounded-full px-3 py-1"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <div className="space-y-4">
                {TRE_HU.map((p) => ({ ...p, ...t.variants[p.slug] })).map((v) => (
                  <div
                    key={v.slug}
                    className={`rounded-2xl overflow-hidden border transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl ${v.highlight ? "border-[#3a7851] bg-[#1a3d2b] text-white ring-2 ring-[#3a7851]/30" : "border-slate-200 bg-white hover:border-emerald-200"}`}
                  >
                    <div className="p-6">
                      <div className="flex items-start gap-4 mb-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <h4
                              className={`text-lg font-bold ${v.highlight ? "text-white" : "text-slate-900"}`}
                            >
                              <Link
                                href={localizedPath(lang, "productDetail", v.slug)}
                                className="hover:underline"
                              >
                                {v.name}
                              </Link>
                            </h4>
                            {v.badge && (
                              <span
                                className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${v.highlight ? "bg-emerald-400/20 text-emerald-300 border border-emerald-400/30" : "bg-emerald-50 text-emerald-700 border border-emerald-200"}`}
                              >
                                {v.badge}
                              </span>
                            )}
                          </div>
                          <p
                            className={`text-sm ${v.highlight ? "text-emerald-300" : "text-slate-500"}`}
                          >
                            {v.weight}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <p
                          className={`text-2xl font-bold ${v.highlight ? "text-emerald-300" : "text-[#3a7851]"}`}
                        >
                          {money(v.price, lang, cur)}
                        </p>
                        {en ? (
                          <EnContactButtons
                            primaryOnly
                            size="sm"
                            label={t.order}
                            text={waFor(v.slug)}
                          />
                        ) : (
                          <a
                            href={CONTACT_INFO.ZALO}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Button
                              size="sm"
                              className={`rounded-full h-10 px-6 font-semibold text-sm ${v.highlight ? "bg-[#0068FF] hover:bg-[#0055d4] text-white" : "bg-[#3a7851] hover:bg-[#2f6342] text-white"}`}
                            >
                              {t.order}
                            </Button>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <p className="text-center text-sm text-slate-400 mt-8">
            {t.priceNote}
          </p>
          <p className="text-center text-xs text-slate-400 mt-1 italic">
            {t.priceNote2}
          </p>
        </div>
      </section>

      {/* 7. REVIEWS (Vietnamese only) */}
      {!en && (
      <section className="py-24 bg-white px-4 md:px-6">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-14">
            <Badge className="bg-amber-50 text-amber-700 border-amber-200 mb-4 rounded-full px-4 py-1.5">
              <Star className="w-3.5 h-3.5 mr-1.5 fill-amber-400" />
              Khách hàng nói gì
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900">
              Khách đã đặt nói gì
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {REVIEWS.map((r) => (
              <div
                key={r.name}
                className="bg-slate-50 rounded-3xl p-7 border border-slate-100 hover:border-emerald-200 hover:bg-white hover:shadow-lg transition-all duration-300"
              >
                <div className="flex gap-0.5 mb-5">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>
                <p className="text-slate-600 leading-relaxed text-sm mb-6 italic">
                  "{r.text}"
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-sm">
                    {r.avatar}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 text-sm">
                      {r.name}
                    </p>
                    <p className="text-slate-400 text-xs">{r.city}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* ══════════════════════════════════════════════════
          8. HOW TO ENJOY — Serving suggestions
      ══════════════════════════════════════════════════ */}
      <section className="py-20 bg-emerald-50 px-4 md:px-6 border-y border-emerald-100">
        <div className="container mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <Badge className="bg-white text-emerald-700 border-emerald-200 mb-4 rounded-full px-4 py-1.5">
              {t.enjoyBadge}
            </Badge>
            <h2 className="text-3xl font-bold text-slate-900">
              {t.enjoyTitle}
            </h2>
          </div>
          <div className="grid sm:grid-cols-3 md:grid-cols-5 gap-5">
            {t.enjoy.map((item) => (
              <div
                key={item.title}
                className="bg-white rounded-2xl p-6 border border-emerald-100 text-center hover:shadow-md transition-shadow"
              >
                <h3 className="font-bold text-slate-900 text-sm mb-1">
                  {item.title}
                </h3>
                <p className="text-slate-500 text-xs leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {en && (
        <section className="py-20 bg-white px-4 md:px-6">
          <div className="container mx-auto max-w-3xl">
            <h2 className="text-3xl font-bold text-slate-900 text-center mb-10">
              {t.faqTitle}
            </h2>
            <div className="space-y-4">
              {t.faq.map((f) => (
                <div
                  key={f.q}
                  className="bg-slate-50 rounded-2xl p-6 border border-slate-100"
                >
                  <h3 className="font-bold text-slate-900 mb-2">{f.q}</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">{f.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════════
          9. CTA — Bottom conversion block
      ══════════════════════════════════════════════════ */}
      <section className="py-20 px-4 md:px-6 bg-white border-t border-slate-100">
        <div className="container mx-auto max-w-5xl">
          <div className="bg-[#1a3d2b] rounded-[3rem] py-20 px-8 md:px-20 relative overflow-hidden text-center">
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-[500px] h-[300px] bg-emerald-500/20 rounded-full blur-[80px]" />
            </div>
            <div className="relative z-10">
              <p className="text-emerald-400 text-sm font-semibold uppercase tracking-widest mb-4">
                {t.ctaLabel}
              </p>
              <h2 className="text-3xl md:text-5xl font-bold text-white leading-tight mb-6">
                {t.ctaH2a}
                <br className="hidden md:block" /> {t.ctaH2b}
              </h2>
              <p className="text-emerald-200 text-lg font-light mb-10 max-w-xl mx-auto leading-relaxed">
                {t.ctaDesc}
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                {en ? (
                  <EnContactButtons tone="dark" text={genericWa} className="justify-center" />
                ) : (
                  <>
                <a
                  href={CONTACT_INFO.ZALO}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button
                    size="lg"
                    className="h-14 px-12 rounded-full bg-blue-50 text-[#0068FF] hover:bg-[#0068FF] hover:text-white font-bold text-base shadow-2xl hover:scale-105 transition-all duration-200 w-full sm:w-auto gap-2"
                  >
                    <ZaloIcon />
                    Đặt mua qua Zalo
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </a>
                <a
                  href={CONTACT_INFO.FACEBOOK}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button
                    size="lg"
                    className="h-14 px-12 rounded-full bg-[#0068FF] text-white hover:bg-blue-50
                    hover:text-[#0068FF] font-bold text-base shadow-2xl hover:scale-105 transition-all duration-200 w-full sm:w-auto gap-2"
                  >
                    <FacebookIcon />
                    Đặt mua qua Facebook
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </a>
                  </>
                )}
                <Link href={localizedPath(lang, "products")}>
                  <Button
                    size="lg"
                    variant="outline"
                    className="h-14 px-10 rounded-full border-emerald-500/40 text-emerald-300 hover:text-white hover:bg-emerald-800 font-semibold text-base bg-transparent w-full sm:w-auto"
                  >
                    {t.ctaMore}
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
