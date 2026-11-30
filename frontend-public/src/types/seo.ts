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
  jsonLd?: JsonLdObject;
}

export interface ResolvedPageMetadata {
  status: 200 | 404;
  metadata: PageMetadata;
}

export type JsonLdValue =
  | string
  | number
  | boolean
  | null
  | JsonLdValue[]
  | { [key: string]: JsonLdValue };

export type JsonLdObject = {
  [key: string]: JsonLdValue;
};
