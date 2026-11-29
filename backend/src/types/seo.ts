import type { Lang, LangId } from "../config/languages.js";

export interface UrlAlternate {
  lang: Lang;
  path: string;
}

export interface IndexableUrl {
  lang: Lang;
  path: string;
  lastmod?: string;
  alternates: UrlAlternate[];
}

export interface ListingIndexableUrl extends IndexableUrl {
  index: number;
  langId: LangId;
}

export interface NewsIndexableUrl extends IndexableUrl {
  id: number;
  langId: LangId;
}

export interface PageMetadata {
  lang: Lang;

  title: string;
  description?: string;

  canonical?: string;
  alternates?: UrlAlternate[];

  noindex?: boolean;

  ogType?: "website" | "article";
  ogImage?: string;
  ogImageAlt?: string;
  preloadImage?: string;
}
export interface ResolvedPageMetadata {
  status: 200 | 404;
  metadata: PageMetadata;
}
