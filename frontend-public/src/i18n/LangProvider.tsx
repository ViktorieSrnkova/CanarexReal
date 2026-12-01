import { useEffect, useState } from "react";
import { LangContext } from "./langContext";
import type { Language } from "../types/general";
import { getLegacyListingLang } from "../utils/legacyListingPath";
import { getBrowserLanguage } from "../utils/browserLanguage";
const getInitialLang = (): Language => {
  const pathname = window.location.pathname;

  const legacyLang = getLegacyListingLang(pathname);

  if (legacyLang) {
    return legacyLang;
  }

  const pathLang = pathname.split("/")[1];

  if (pathLang === "cs" || pathLang === "en" || pathLang === "sk") {
    return pathLang;
  }

  const saved = localStorage.getItem("lang");

  if (saved === "cs" || saved === "en" || saved === "sk") {
    return saved;
  }

  for (const language of navigator.languages ?? [navigator.language]) {
    const code = language.toLowerCase().split("-")[0];

    if (code === "cs" || code === "en" || code === "sk") {
      return code;
    }
  }

  return getBrowserLanguage();
};

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Language>(getInitialLang);

  useEffect(() => {
    localStorage.setItem("lang", lang);
  }, [lang]);

  return (
    <LangContext.Provider value={{ lang, setLang }}>
      {children}
    </LangContext.Provider>
  );
}
