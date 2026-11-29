import type { Language } from "./general";

export interface UrlAlternate {
  lang: Language;
  path: string;
}

export interface PageMetadata {
  lang: Language;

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
