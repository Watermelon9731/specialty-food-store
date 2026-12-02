import vi from "./dictionaries/vi";
import en from "./dictionaries/en";
import type { Lang } from "./routing";

export type Dictionary = typeof vi;

export function getDictionary(lang: Lang): Dictionary {
  return lang === "en" ? en : vi;
}
