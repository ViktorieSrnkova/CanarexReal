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

import { getContentText } from "../../utils/getContentText.js";

import type { PageMetadata } from "../../types/seo.js";

import { PAGE_METADATA } from "../../config/pageMetadata.js";
import { PAGE_ROUTES } from "../../config/pageRoutes.js";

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

  return {
    lang,
    title: buildTitle(title),

    description: buildDescription(translation.popis, title),

    canonical: buildAbsoluteUrl(buildListingPath(index, langId)),

    alternates: availableLanguages.map((id) => ({
      lang: getLangCode(id),
      path: buildListingPath(index, id),
    })),

    ogType: "website",

    ...(ogImage ? { ogImage, ogImageAlt: title } : {}),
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

  return {
    lang,
    title: buildTitle(title),

    description: buildDescription(translation.text, title),

    canonical: buildAbsoluteUrl(buildNewsPath(id, langId)),

    alternates: availableLanguages.map((idLang) => ({
      lang: getLangCode(idLang),
      path: buildNewsPath(id, idLang),
    })),

    ogType: "article",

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

  return {
    lang,
    title: text.title,
    description: text.description,

    canonical: buildAbsoluteUrl(`/${lang}${page.path}`),

    alternates: page.languages.map((availableLang) => ({
      lang: availableLang,
      path: `/${availableLang}${page.path}`,
    })),

    ogType: "website",
    ogImage: buildAbsoluteUrl("/pages/hero4.webp"),
    ogImageAlt: "CanarexReal",

    ...(page.preloadImage ? { preloadImage: page.preloadImage } : {}),
  };
}
