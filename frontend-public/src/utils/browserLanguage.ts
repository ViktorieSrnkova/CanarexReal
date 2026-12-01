import type { Language } from "../types/general";

export function getBrowserLanguage(): Language {
  const language = navigator.languages?.[0] ?? navigator.language;

  if (!language) {
    return "cs";
  }

  const code = language.toLowerCase().split("-")[0];

  if (code === "cs" || code === "sk" || code === "en") {
    return code;
  }

  return "en";
}
