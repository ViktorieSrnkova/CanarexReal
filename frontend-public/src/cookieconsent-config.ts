import * as CookieConsent from "vanilla-cookieconsent";
import type { CookieConsentConfig } from "vanilla-cookieconsent";

function updateGtagConsent() {
  if (typeof window.gtag !== "function") return;

  const analyticsAccepted = CookieConsent.acceptedCategory("analytics");
  const marketingAccepted = CookieConsent.acceptedCategory("marketing");

  window.gtag("consent", "update", {
    analytics_storage: analyticsAccepted ? "granted" : "denied",
    functionality_storage: analyticsAccepted ? "granted" : "denied",
    personalization_storage: analyticsAccepted ? "granted" : "denied",
    ad_storage: marketingAccepted ? "granted" : "denied",
    ad_user_data: marketingAccepted ? "granted" : "denied",
    ad_personalization: marketingAccepted ? "granted" : "denied",
    security_storage: "granted",
  });
}

export const cookieConsentConfig: CookieConsentConfig = {
  guiOptions: {
    consentModal: {
      layout: "cloud inline",
      position: "bottom center",
      equalWeightButtons: true,
      flipButtons: false,
    },
    preferencesModal: {
      layout: "box",
      position: "right",
      equalWeightButtons: true,
      flipButtons: false,
    },
  },

  onFirstConsent: () => {
    updateGtagConsent();
  },
  onConsent: () => {
    updateGtagConsent();
  },
  onChange: () => {
    updateGtagConsent();
  },

  categories: {
    necessary: {
      enabled: true,
      readOnly: true,
    },
    analytics: {
      autoClear: {
        cookies: [{ name: /^_ga/ }, { name: "_gid" }],
      },
    },
    marketing: {
      autoClear: {
        cookies: [{ name: /^_fbp/ }, { name: /^_gcl_/ }],
      },
    },
  },

  language: {
    default: "cs",
    autoDetect: "document",
    translations: {
      cs: {
        consentModal: {
          title: "Používáme soubory cookies",
          description:
            "Tento web používá soubory cookies k zajištění správného fungování, analýze návštěvnosti a personalizaci reklam. Svůj výběr můžete kdykoli upravit.",
          acceptAllBtn: "Přijmout vše",
          acceptNecessaryBtn: "Odmítnout vše",
          showPreferencesBtn: "Nastavení cookies",
          footer: '<a href="/cs/gdpr">Zpracování osobních údajů</a>',
        },
        preferencesModal: {
          title: "Nastavení cookies",
          acceptAllBtn: "Přijmout vše",
          acceptNecessaryBtn: "Odmítnout vše",
          savePreferencesBtn: "Uložit nastavení",
          closeIconLabel: "Zavřít",
          sections: [
            {
              title: "Používání cookies",
              description:
                "Níže si můžete zvolit, jaké kategorie souborů cookies povolíte. Nezbytné cookies nelze vypnout, protože jsou nutné pro základní fungování webu.",
            },
            {
              title: "Nezbytné cookies",
              description:
                "Tyto cookies jsou nutné pro správné fungování webu a uložení vaší volby ohledně cookies.",
              linkedCategory: "necessary",
            },
            {
              title: "Analytické cookies",
              description:
                "Pomáhají nám pochopit, jak návštěvníci web používají (např. Google Analytics), abychom jej mohli dále zlepšovat.",
              linkedCategory: "analytics",
            },
            {
              title: "Marketingové cookies",
              description:
                "Slouží k měření výkonu a zobrazování relevantních reklam (např. Google Ads, Meta).",
              linkedCategory: "marketing",
            },
          ],
        },
      },

      sk: {
        consentModal: {
          title: "Používame súbory cookies",
          description:
            "Tento web používa súbory cookies na zabezpečenie správneho fungovania, analýzu návštevnosti a personalizáciu reklám. Svoj výber môžete kedykoľvek upraviť.",
          acceptAllBtn: "Prijať všetko",
          acceptNecessaryBtn: "Odmietnuť všetko",
          showPreferencesBtn: "Nastavenie cookies",
          footer: '<a href="/sk/gdpr">Spracovanie osobných údajov</a>',
        },
        preferencesModal: {
          title: "Nastavenie cookies",
          acceptAllBtn: "Prijať všetko",
          acceptNecessaryBtn: "Odmietnuť všetko",
          savePreferencesBtn: "Uložiť nastavenia",
          closeIconLabel: "Zavrieť",
          sections: [
            {
              title: "Používanie cookies",
              description:
                "Nižšie si môžete zvoliť, ktoré kategórie súborov cookies povolíte. Nevyhnutné cookies nie je možné vypnúť, pretože sú potrebné pre základné fungovanie webu.",
            },
            {
              title: "Nevyhnutné cookies",
              description:
                "Tieto cookies sú potrebné pre správne fungovanie webu a uloženie vašej voľby ohľadom cookies.",
              linkedCategory: "necessary",
            },
            {
              title: "Analytické cookies",
              description:
                "Pomáhajú nám pochopiť, ako návštevníci web používajú (napr. Google Analytics), aby sme ho mohli ďalej zlepšovať.",
              linkedCategory: "analytics",
            },
            {
              title: "Marketingové cookies",
              description:
                "Slúžia na meranie výkonu a zobrazovanie relevantných reklám (napr. Google Ads, Meta).",
              linkedCategory: "marketing",
            },
          ],
        },
      },

      en: {
        consentModal: {
          title: "We use cookies",
          description:
            "We use cookies to ensure basic website functionality, analyze traffic, and personalize ads. You can change your preferences at any time.",
          acceptAllBtn: "Accept all",
          acceptNecessaryBtn: "Reject all",
          showPreferencesBtn: "Cookie settings",
          footer: '<a href="/en/gdpr">Privacy Policy</a>',
        },
        preferencesModal: {
          title: "Cookie preferences",
          acceptAllBtn: "Accept all",
          acceptNecessaryBtn: "Reject all",
          savePreferencesBtn: "Save preferences",
          closeIconLabel: "Close",
          sections: [
            {
              title: "Cookie usage",
              description:
                "You can choose which categories of cookies you want to allow below. Strictly necessary cookies cannot be disabled as they are required for the website to work.",
            },
            {
              title: "Strictly necessary cookies",
              description:
                "These cookies are essential for the proper functioning of the website and for remembering your consent choice.",
              linkedCategory: "necessary",
            },
            {
              title: "Analytics cookies",
              description:
                "These cookies help us understand how visitors interact with our website (e.g., Google Analytics) so we can improve it.",
              linkedCategory: "analytics",
            },
            {
              title: "Marketing cookies",
              description:
                "These cookies are used to measure ad performance and deliver relevant advertisements (e.g., Google Ads, Meta).",
              linkedCategory: "marketing",
            },
          ],
        },
      },
    },
  },
};
