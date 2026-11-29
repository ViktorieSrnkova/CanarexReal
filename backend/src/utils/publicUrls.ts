import { getLangCode, type LangId } from "../config/languages.js";

import { BASE_URL } from "../config/pageRoutes.js";

export function buildListingPath(index: number, langId: LangId): string {
  return `/${getLangCode(langId)}/listings/${index}`;
}

export function buildNewsPath(id: number, langId: LangId): string {
  return `/${getLangCode(langId)}/news/${id}`;
}

export function buildAbsoluteUrl(path: string): string {
  return new URL(path, BASE_URL).href;
}
