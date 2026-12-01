import type { Language } from "../types/general";

export function getLegacyListingLang(pathname: string): Language | null {
  const match = pathname.match(
    /^(?:\/(cs|en|sk))?\/properties\/[0-9]+(?:\/(cz|cs|en|sk))?\/?$/,
  );

  if (!match) return null;

  const prefix = match[1];
  const suffix = match[2];

  const lang = prefix ?? suffix ?? "cs";

  if (lang === "cz") return "cs";

  if (lang === "cs" || lang === "en" || lang === "sk") {
    return lang;
  }

  return null;
}
