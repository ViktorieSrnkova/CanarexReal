import type { Lang } from "./languages.js";

interface SeoText {
  title: string;
  description: string;
}

export type PageSeoKey =
  | "home"
  | "contact"
  | "listings"
  | "map"
  | "mortgage"
  | "news"
  | "services"
  | "faq"
  | "sponsors"
  | "gdpr"
  | "me"
  | "favorites"
  | "forms"
  | "resetPassword"
  | "notFound";

export const PAGE_METADATA = {
  cs: {
    home: {
      title: "Nemovitosti na Tenerife | CanarexReal",
      description:
        "Najděte svůj domov na Tenerife. Prodej apartmánů, domů a vil, investice do nemovitostí a kompletní realitní servis pro Čechy a Slováky.",
    },
    contact: {
      title: "Kontakt | CanarexReal Tenerife",
      description:
        "Kontaktujte realitní kancelář CanarexReal na Tenerife. Pomůžeme vám s koupí, prodejem i investicemi do nemovitostí.",
    },
    listings: {
      title: "Nemovitosti na prodej na Tenerife | CanarexReal",
      description:
        "Prohlédněte si nabídku nemovitostí na Tenerife. Apartmány, domy a vily u moře pro vlastní bydlení, rekreaci i investici.",
    },
    map: {
      title: "Mapa nemovitostí na Tenerife | CanarexReal",
      description:
        "Vyhledávejte nemovitosti na Tenerife na interaktivní mapě. Porovnejte lokality, ceny a dostupné nabídky.",
    },
    mortgage: {
      title: "Hypotéky na Tenerife | CanarexReal",
      description:
        "Zjistěte, jak financovat koupi nemovitosti na Tenerife. Pomůžeme vám s hypotékou ve Španělsku krok za krokem.",
    },
    news: {
      title: "Život a investice na Tenerife | CanarexReal",
      description:
        "Praktické informace o životě, bydlení a investicích na Tenerife. Objevte zajímavé lokality, španělské daně a životní styl na ostrově.",
    },
    services: {
      title: "Realitní služby na Tenerife | CanarexReal",
      description:
        "Kompletní realitní servis na Tenerife. Koupě a prodej nemovitostí, právní poradenství, hypotéky a pomoc s investicemi.",
    },
    faq: {
      title: "Koupě nemovitosti na Tenerife – FAQ | CanarexReal",
      description:
        "Odpovědi na nejčastější otázky o koupi nemovitosti na Tenerife, financování, daních a životě ve Španělsku.",
    },
    sponsors: {
      title: "Partneři | CanarexReal",
      description: "Seznamte se s partnery realitní kanceláře CanarexReal.",
    },
    gdpr: {
      title: "Ochrana osobních údajů | CanarexReal",
      description:
        "Informace o zpracování a ochraně osobních údajů při využívání služeb realitní kanceláře CanarexReal.",
    },
    me: {
      title: "Můj účet | CanarexReal",
      description: "Správa uživatelského účtu.",
    },
    favorites: {
      title: "Oblíbené nemovitosti | CanarexReal",
      description: "Přehled vašich oblíbených nemovitostí.",
    },
    forms: {
      title: "Moje formuláře | CanarexReal",
      description: "Přehled vašich formulářů.",
    },
    resetPassword: {
      title: "Obnovení hesla | CanarexReal",
      description: "Obnovení hesla k uživatelskému účtu.",
    },
    notFound: {
      title: "Stránka nenalezena | CanarexReal",
      description: "Tato stránka neexistuje nebo již není dostupná.",
    },
  },

  en: {
    home: {
      title: "Real Estate in Tenerife | CanarexReal",
      description:
        "Find your home in Tenerife. Explore apartments, houses and villas for sale, property investment opportunities and comprehensive real estate services.",
    },
    contact: {
      title: "Contact | CanarexReal Tenerife",
      description:
        "Contact CanarexReal, your real estate agency in Tenerife. We help you buy, sell and invest in property.",
    },
    listings: {
      title: "Properties for Sale in Tenerife | CanarexReal",
      description:
        "Explore apartments, houses and villas for sale in Tenerife. Find your ideal permanent home, holiday property or investment.",
    },
    map: {
      title: "Tenerife Property Map | CanarexReal",
      description:
        "Explore properties for sale in Tenerife on our interactive map. Compare locations, prices and available listings.",
    },
    mortgage: {
      title: "Mortgages in Tenerife | CanarexReal",
      description:
        "Learn how to finance your property purchase in Tenerife. We guide you through the Spanish mortgage process step by step.",
    },
    news: {
      title: "Living and Investing in Tenerife | CanarexReal",
      description:
        "Discover practical advice about living, buying property and investing in Tenerife, including locations, taxes and island life.",
    },
    services: {
      title: "Real Estate Services in Tenerife | CanarexReal",
      description:
        "Comprehensive real estate services in Tenerife, including property purchases, sales, legal assistance, mortgages and investment advice.",
    },
    faq: {
      title: "Buying Property in Tenerife – FAQ | CanarexReal",
      description:
        "Find answers to frequently asked questions about buying property in Tenerife, mortgages, taxes and living in Spain.",
    },
    sponsors: {
      title: "Partners | CanarexReal",
      description: "Meet the partners of CanarexReal real estate agency.",
    },
    gdpr: {
      title: "Privacy Policy | CanarexReal",
      description:
        "Learn how CanarexReal processes and protects your personal data when you use our real estate services.",
    },
    me: {
      title: "My Account | CanarexReal",
      description: "Manage your user account.",
    },
    favorites: {
      title: "Favorite Properties | CanarexReal",
      description: "View your favorite properties.",
    },
    forms: {
      title: "My Forms | CanarexReal",
      description: "View your submitted forms.",
    },
    resetPassword: {
      title: "Reset Password | CanarexReal",
      description: "Reset your account password.",
    },
    notFound: {
      title: "Page Not Found | CanarexReal",
      description: "This page does not exist or is no longer available.",
    },
  },

  sk: {
    home: {
      title: "Nehnuteľnosti na Tenerife | CanarexReal",
      description:
        "Nájdite svoj domov na Tenerife. Predaj apartmánov, domov a víl, investície do nehnuteľností a komplexné realitné služby pre Čechov a Slovákov.",
    },
    contact: {
      title: "Kontakt | CanarexReal Tenerife",
      description:
        "Kontaktujte realitnú kanceláriu CanarexReal na Tenerife. Pomôžeme vám s kúpou, predajom aj investíciami do nehnuteľností.",
    },
    listings: {
      title: "Nehnuteľnosti na predaj na Tenerife | CanarexReal",
      description:
        "Prezrite si ponuku nehnuteľností na Tenerife. Apartmány, domy a vily pri mori na vlastné bývanie, rekreáciu aj investíciu.",
    },
    map: {
      title: "Mapa nehnuteľností na Tenerife | CanarexReal",
      description:
        "Vyhľadávajte nehnuteľnosti na Tenerife na interaktívnej mape. Porovnajte lokality, ceny a dostupné ponuky.",
    },
    mortgage: {
      title: "Hypotéky na Tenerife | CanarexReal",
      description:
        "Zistite, ako financovať kúpu nehnuteľnosti na Tenerife. Pomôžeme vám s hypotékou v Španielsku krok za krokom.",
    },
    news: {
      title: "Život a investície na Tenerife | CanarexReal",
      description:
        "Praktické informácie o živote, bývaní a investíciách na Tenerife. Objavte zaujímavé lokality, španielske dane a životný štýl na ostrove.",
    },
    services: {
      title: "Realitné služby na Tenerife | CanarexReal",
      description:
        "Komplexné realitné služby na Tenerife. Kúpa a predaj nehnuteľností, právne poradenstvo, hypotéky a pomoc s investíciami.",
    },
    faq: {
      title: "Kúpa nehnuteľnosti na Tenerife – FAQ | CanarexReal",
      description:
        "Odpovede na najčastejšie otázky o kúpe nehnuteľnosti na Tenerife, financovaní, daniach a živote v Španielsku.",
    },
    sponsors: {
      title: "Partneri | CanarexReal",
      description: "Zoznámte sa s partnermi realitnej kancelárie CanarexReal.",
    },
    gdpr: {
      title: "Ochrana osobných údajov | CanarexReal",
      description:
        "Informácie o spracovaní a ochrane osobných údajov pri využívaní služieb realitnej kancelárie CanarexReal.",
    },
    me: {
      title: "Môj účet | CanarexReal",
      description: "Správa používateľského účtu.",
    },
    favorites: {
      title: "Obľúbené nehnuteľnosti | CanarexReal",
      description: "Prehľad vašich obľúbených nehnuteľností.",
    },
    forms: {
      title: "Moje formuláre | CanarexReal",
      description: "Prehľad vašich formulárov.",
    },
    resetPassword: {
      title: "Obnovenie hesla | CanarexReal",
      description: "Obnovenie hesla k používateľskému účtu.",
    },
    notFound: {
      title: "Stránka nenájdená | CanarexReal",
      description: "Táto stránka neexistuje alebo už nie je dostupná.",
    },
  },
} as const satisfies Record<Lang, Record<PageSeoKey, SeoText>>;
