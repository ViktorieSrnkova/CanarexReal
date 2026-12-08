import { SEO_CONFIG } from "../../config/seo.js";

import { getLangCode, getLangId, type Lang } from "../../config/languages.js";
import { getPublicMediaUrl } from "../../utils/mediaUrls.js";
import {
  getPublishedListing,
  getAvailableListingLanguages,
  getPublishedNews,
  getAvailableNewsLanguages,
} from "./publishedContent.service.js";

import {
  buildListingPath,
  buildNewsPath,
  buildAbsoluteUrl,
} from "../../utils/publicUrls.js";
import {
  buildJsonLd,
  getOrganizationSchema,
  getWebsiteSchema,
  getWebPageSchema,
  getArticleSchema,
  getBreadcrumbSchema,
  getRealEstateListingSchema,
} from "./jsonLd.service.js";

import { getContentText } from "../../utils/getContentText.js";

import type { PageMetadata } from "../../types/seo.js";

import { PAGE_METADATA } from "../../config/pageMetadata.js";
import { PAGE_ROUTES } from "../../config/pageRoutes.js";
import {
  getGalleryImagePreload,
  HERO_IMAGE_PRELOADS,
} from "../../config/imagePreloads.js";

const SEO_TEXTS = {
  cs: {
    listing: "Nemovitost",
    news: "Zajímavost",
  },
  en: {
    listing: "Property",
    news: "News",
  },
  sk: {
    listing: "Nehnuteľnosť",
    news: "Zaujímavosť",
  },
} as const;
const BREADCRUMB_TEXTS = {
  cs: {
    home: "Úvod",
    listings: "Nabídka nemovitostí",
    news: "Zajímavosti",
  },
  en: {
    home: "Home",
    listings: "Properties",
    news: "News",
  },
  sk: {
    home: "Úvod",
    listings: "Ponuka nehnuteľností",
    news: "Zaujímavosti",
  },
} as const;
const MEDIA_ORIGIN = "https://media.canarexreal.com";
const API_ORIGIN = "https://api.canarexreal.com";

function buildTitle(title: string): string {
  return `${title} | ${SEO_CONFIG.siteName}`;
}

function buildDescription(content: unknown, fallback: string): string {
  const text = getContentText(content) || fallback;

  const maxLength = SEO_CONFIG.descriptionMaxLength;

  if (text.length <= maxLength) {
    return text;
  }

  const shortened = text.slice(0, maxLength - 1);
  const lastSpace = shortened.lastIndexOf(" ");

  return (
    (lastSpace > maxLength * 0.7
      ? shortened.slice(0, lastSpace)
      : shortened
    ).trimEnd() + "…"
  );
}

export function getNotFoundMetadata(lang: Lang): PageMetadata {
  const text = PAGE_METADATA[lang].notFound;

  return {
    lang,
    title: text.title,
    description: text.description,
    noindex: true,
  };
}

export async function getListingMetadata(
  index: number,
  lang: Lang,
): Promise<PageMetadata | null> {
  const langId = getLangId(lang);

  const listing = await getPublishedListing(index, langId);

  if (!listing) return null;

  const translation = listing.inzeraty_preklady[0];

  if (!translation) return null;

  const availableLanguages = await getAvailableListingLanguages(index);

  const title =
    translation.titulek.trim() || `${SEO_TEXTS[lang].listing} ${index}`;

  const image = listing.obrazky[0];

  const ogImage =
    image && image.mime_typ?.startsWith("image/")
      ? getPublicMediaUrl(image)
      : undefined;

  const galleryPreload = ogImage ? getGalleryImagePreload(ogImage) : undefined;

  const canonical = buildAbsoluteUrl(buildListingPath(index, langId));

  const description = buildDescription(translation.popis, title);

  const jsonLd = buildJsonLd(
    getOrganizationSchema(),

    getWebsiteSchema(),

    getRealEstateListingSchema({
      listing,
      url: canonical,
      lang,
      title,
      description: getContentText(translation.popis) || title,
    }),

    getBreadcrumbSchema([
      {
        name: BREADCRUMB_TEXTS[lang].home,
        url: buildAbsoluteUrl(`/${lang}`),
      },
      {
        name: BREADCRUMB_TEXTS[lang].listings,
        url: buildAbsoluteUrl(`/${lang}/listings`),
      },
      {
        name: title,
        url: canonical,
      },
    ]),
  );

  return {
    lang,

    title: buildTitle(title),

    description,

    canonical,

    alternates: availableLanguages.map((id) => ({
      lang: getLangCode(id),
      path: buildListingPath(index, id),
    })),

    ogType: "website",
    ...(galleryPreload ? { preloadImages: [galleryPreload] } : {}),
    jsonLd,
    preconnectOrigins: [MEDIA_ORIGIN, API_ORIGIN],
    ...(ogImage
      ? {
          ogImage,
          ogImageAlt: title,
        }
      : {}),
  };
}

export async function getNewsMetadata(
  id: number,
  lang: Lang,
): Promise<PageMetadata | null> {
  const langId = getLangId(lang);

  const news = await getPublishedNews(id, langId);

  if (!news) return null;

  const translation = news.aktuality_preklady[0];

  if (!translation) return null;

  const availableLanguages = await getAvailableNewsLanguages(id);

  const title = translation.titulek.trim() || `${SEO_TEXTS[lang].news} ${id}`;
  const image = news.obrazky[0];

  const ogImage =
    image && image.mime_typ?.startsWith("image/")
      ? getPublicMediaUrl(image)
      : undefined;
  const canonical = buildAbsoluteUrl(buildNewsPath(id, langId));

  const description = buildDescription(translation.text, title);

  const jsonLd = buildJsonLd(
    getOrganizationSchema(),
    getWebsiteSchema(),

    getArticleSchema({
      url: canonical,
      lang,
      title,
      description: getContentText(translation.text) || title,
      datePublished: news.datum_vytvoreni.toISOString(),
      ...(ogImage ? { image: ogImage } : {}),
    }),

    getBreadcrumbSchema([
      {
        name: BREADCRUMB_TEXTS[lang].home,
        url: buildAbsoluteUrl(`/${lang}`),
      },
      {
        name: BREADCRUMB_TEXTS[lang].news,
        url: buildAbsoluteUrl(`/${lang}/news`),
      },
      {
        name: title,
        url: canonical,
      },
    ]),
  );
  return {
    lang,
    title: buildTitle(title),
    description,
    canonical,

    alternates: availableLanguages.map((idLang) => ({
      lang: getLangCode(idLang),
      path: buildNewsPath(id, idLang),
    })),

    ogType: "article",

    jsonLd,
    preconnectOrigins: [MEDIA_ORIGIN, API_ORIGIN],
    ...(ogImage ? { ogImage, ogImageAlt: title } : {}),
  };
}
export function getFixedPageMetadata(
  path: string,
  lang: Lang,
): PageMetadata | null {
  const page = PAGE_ROUTES.find(
    (page) => page.path === path && page.languages.includes(lang),
  );

  if (!page) {
    return null;
  }

  const text = PAGE_METADATA[lang][page.seoKey];

  const indexable = page.indexable && !page.requiresAuth;

  if (!indexable) {
    return {
      lang,
      title: text.title,
      description: text.description,
      noindex: true,
    };
  }
  const canonical = buildAbsoluteUrl(`/${lang}${page.path}`);

  const pageType =
    page.path === "/contact"
      ? "ContactPage"
      : page.path === "/listings" || page.path === "/news"
        ? "CollectionPage"
        : "WebPage";

  const jsonLd = buildJsonLd(
    getOrganizationSchema(),
    getWebsiteSchema(),
    getWebPageSchema(canonical, lang, text.title, text.description, pageType),
  );

  return {
    lang,
    title: text.title,
    description: text.description,

    canonical,

    alternates: page.languages.map((availableLang) => ({
      lang: availableLang,
      path: `/${availableLang}${page.path}`,
    })),

    ogType: "website",
    ogImage: buildAbsoluteUrl("/pages/hero4.webp"),
    ogImageAlt: "CanarexReal",

    jsonLd,
    ...(["", "/listings", "/map", "/news"].includes(page.path)
      ? { preconnectOrigins: [MEDIA_ORIGIN, API_ORIGIN] }
      : page.path === "/contact"
        ? { preconnectOrigins: [API_ORIGIN] }
        : {}),

    ...(page.path === ""
      ? { preloadImages: HERO_IMAGE_PRELOADS }
      : page.preloadImage
        ? { preloadImage: page.preloadImage }
        : {}),
  };
}
