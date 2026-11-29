import { LANGUAGES, type Lang } from "./languages.js";
import type { PageSeoKey } from "./pageMetadata.js";

export const BASE_URL = "https://canarexreal.com";

export interface PublicPage {
  path: string;
  languages: readonly Lang[];
  indexable: boolean;
  requiresAuth: boolean;
  seoKey: PageSeoKey;
  preloadImage?: string;
}

export const PAGE_ROUTES: readonly PublicPage[] = [
  {
    path: "",
    languages: LANGUAGES,
    indexable: true,
    requiresAuth: false,
    seoKey: "home",
    preloadImage: "/pages/hero4.webp",
  },
  {
    path: "/contact",
    languages: LANGUAGES,
    indexable: true,
    requiresAuth: false,
    seoKey: "contact",
  },
  {
    path: "/faq",
    languages: LANGUAGES,
    indexable: true,
    requiresAuth: false,
    seoKey: "faq",
  },
  {
    path: "/gdpr",
    languages: LANGUAGES,
    indexable: true,
    requiresAuth: false,
    seoKey: "gdpr",
  },
  {
    path: "/sponsors",
    languages: LANGUAGES,
    indexable: false, //temporary
    requiresAuth: false,
    seoKey: "sponsors",
  },
  {
    path: "/mortgage",
    languages: LANGUAGES,
    indexable: true,
    requiresAuth: false,
    seoKey: "mortgage",
  },
  {
    path: "/services",
    languages: LANGUAGES,
    indexable: true,
    requiresAuth: false,
    seoKey: "services",
  },
  {
    path: "/listings",
    languages: LANGUAGES,
    indexable: true,
    requiresAuth: false,
    seoKey: "listings",
  },
  {
    path: "/map",
    languages: LANGUAGES,
    indexable: true,
    requiresAuth: false,
    seoKey: "map",
  },
  {
    path: "/news",
    languages: LANGUAGES,
    indexable: true,
    requiresAuth: false,
    seoKey: "news",
  },
  {
    path: "/me",
    languages: LANGUAGES,
    indexable: false,
    requiresAuth: true,
    seoKey: "me",
  },
  {
    path: "/reset-password",
    languages: LANGUAGES,
    indexable: false,
    requiresAuth: true,
    seoKey: "resetPassword",
  },
  {
    path: "/favorites",
    languages: LANGUAGES,
    indexable: false,
    requiresAuth: true,
    seoKey: "favorites",
  },
  {
    path: "/forms",
    languages: LANGUAGES,
    indexable: false,
    requiresAuth: true,
    seoKey: "forms",
  },
];
