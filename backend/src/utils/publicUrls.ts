import { getLangCode, type LangId } from "../config/languages";

import { BASE_URL } from "../config/pageRoutes";

export function buildListingPath(index: number, langId: LangId): string {
  return `/${getLangCode(langId)}/listings/${index}`;
}

export function buildNewsPath(id: number, langId: LangId): string {
  return `/${getLangCode(langId)}/news/${id}`;
}

export function buildAbsoluteUrl(path: string): string {
  return new URL(path, BASE_URL).href;
}
