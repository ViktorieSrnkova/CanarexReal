import { LANGUAGES, type Lang } from "./languages.js";

export const BASE_URL = "https://canarexreal.com";

export interface PublicPage {
  path: string;
  languages: readonly Lang[];
  indexable: boolean;
  requiresAuth: boolean;
}

export const PAGE_ROUTES: readonly PublicPage[] = [
  { path: "", languages: LANGUAGES, indexable: true, requiresAuth: false },
  {
    path: "/contact",
    languages: LANGUAGES,
    indexable: true,
    requiresAuth: false,
  },
  { path: "/faq", languages: LANGUAGES, indexable: true, requiresAuth: false },
  { path: "/gdpr", languages: LANGUAGES, indexable: true, requiresAuth: false },
  {
    path: "/sponsors",
    languages: LANGUAGES,
    indexable: true,
    requiresAuth: false,
  },
  {
    path: "/mortgage",
    languages: LANGUAGES,
    indexable: true,
    requiresAuth: false,
  },
  {
    path: "/services",
    languages: LANGUAGES,
    indexable: true,
    requiresAuth: false,
  },
  {
    path: "/listings",
    languages: LANGUAGES,
    indexable: true,
    requiresAuth: false,
  },
  { path: "/map", languages: LANGUAGES, indexable: true, requiresAuth: false },
  { path: "/news", languages: LANGUAGES, indexable: true, requiresAuth: false },
  {
    path: "/me",
    languages: LANGUAGES,
    indexable: false,
    requiresAuth: true,
  },
  {
    path: "/reset-password",
    languages: LANGUAGES,
    indexable: false,
    requiresAuth: true,
  },
  {
    path: "/favorites",
    languages: LANGUAGES,
    indexable: false,
    requiresAuth: true,
  },
  {
    path: "/forms",
    languages: LANGUAGES,
    indexable: false,
    requiresAuth: true,
  },
];
