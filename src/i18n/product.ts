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
