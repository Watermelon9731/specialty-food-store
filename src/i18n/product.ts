type Lang = "vi" | "en";

type Localizable = {
  name: string;
  description?: string | null;
  note?: string | null;
  origin?: string | null;
  nameEn?: string | null;
  descriptionEn?: string | null;
  noteEn?: string | null;
  originEn?: string | null;
};

// Blank strings from the admin form count as missing.
const val = (s?: string | null) => (s && s.trim() ? s : null);

export function localizeProduct<T extends Localizable>(p: T, lang: Lang) {
  if (lang === "vi") {
    return {
      name: p.name,
      description: p.description ?? null,
      note: p.note ?? null,
      origin: p.origin ?? null,
    };
  }
  // ponytail: no VI fallback for description/note/origin, EN pages must not leak Vietnamese copy
  return {
    name: val(p.nameEn) ?? p.name,
    description: val(p.descriptionEn),
    note: val(p.noteEn),
    origin: val(p.originEn),
  };
}

export const isEnIndexable = (p: { nameEn?: string | null }) => !!val(p.nameEn);

export const localizeCategoryName = (
  c: { name: string; nameEn?: string | null },
  lang: Lang,
) => (lang === "en" ? (val(c.nameEn) ?? c.name) : c.name);

// Cut at a word boundary so the result is <= max chars.
function clip(s: string, max: number) {
  if (s.length <= max) return s;
  const cut = s.slice(0, max + 1);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:–-]+$/, "");
}

// Layout template adds " | Tré Bà Liên" (15 chars); full title target is 50-60, so 35-45 here.
const EN_TITLE_MAX = 45;
const EN_TITLE_SUFFIXES = [" | Handmade Binh Dinh Specialty", " | Handmade in Binh Dinh", " | Binh Dinh", ""];

export function enProductTitle(name: string) {
  const suffix = EN_TITLE_SUFFIXES.find((s) => name.length + s.length <= EN_TITLE_MAX) ?? "";
  return suffix || name.length <= EN_TITLE_MAX ? name + suffix : clip(name, EN_TITLE_MAX);
}

export function enProductDescription(name: string, descriptionEn?: string | null) {
  const parts = [
    val(descriptionEn)?.replace(/\s+/g, " ").trim(),
    `${name} is a handmade Binh Dinh specialty from the Tré Bà Liên home kitchen in Quy Nhơn.`,
    "Cold-packed and shipped across Vietnam.",
    "Contact us to order.",
    "Message us any time for details.",
  ];
  let out = "";
  for (const p of parts) {
    if (out.length >= 150) break;
    if (p) out = out ? `${out} ${p}` : p;
  }
  return clip(out, 160);
}
