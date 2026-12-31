import { useEffect } from "react";
import { useLang } from "../hooks/i18n/useLang";
import "vanilla-cookieconsent/dist/cookieconsent.css";
import "../styles/cookieconsent.css";
import * as CookieConsent from "vanilla-cookieconsent";
import { cookieConsentConfig } from "../cookieconsent-config";

let initialization: Promise<void> | undefined;

export default function CookieConsentManager() {
  const { lang } = useLang();

  useEffect(() => {
    document.documentElement.lang = lang;

    if (!initialization) {
      initialization = CookieConsent.run({
        ...cookieConsentConfig,
        language: {
          ...cookieConsentConfig.language,
          default: lang,
          autoDetect: "document",
        },
      });
    }

    let cancelled = false;

    async function syncLanguage() {
      await initialization;

      if (!cancelled) {
        await CookieConsent.setLanguage(lang);
      }
    }

    void syncLanguage().catch((error) => {
      console.error("Failed to initialize cookie consent:", error);
    });

    return () => {
      cancelled = true;
    };
  }, [lang]);

  return null;
}
