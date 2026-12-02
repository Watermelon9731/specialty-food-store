import { getDictionary } from "./index";
import type { Lang } from "./routing";

// Unknown units fall back to the raw value.
export const unitLabel = (lang: Lang, unit: string) =>
  (getDictionary(lang).units as Record<string, string>)[unit] ?? unit;

export const fmt = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
