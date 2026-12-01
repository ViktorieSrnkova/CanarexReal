import { isLang, type Lang } from "../../config/languages.js";

import {
  getFixedPageMetadata,
  getListingMetadata,
  getNewsMetadata,
  getNotFoundMetadata,
} from "./metadata.service.js";

import type { ResolvedPageMetadata } from "../../types/seo.js";
import { parsePublicId } from "../../utils/parsePublicId.js";
import { getLegacyListingLang } from "../../utils/legacyListingPath.js";

function notFound(lang: Lang): ResolvedPageMetadata {
  return {
    status: 404,
    metadata: getNotFoundMetadata(lang),
  };
}

export async function resolvePageMetadata(
  pathname: string,
): Promise<ResolvedPageMetadata> {
  const normalizedPath = pathname.replace(/\/+$/, "") || "/";

  const segments = normalizedPath.split("/");
  const legacyLang = getLegacyListingLang(pathname);

  if (legacyLang) {
    return {
      status: 404,
      metadata: getNotFoundMetadata(legacyLang),
    };
  }

  const rawLang = segments[1];

  if (!rawLang || !isLang(rawLang)) {
    return notFound("cs");
  }

  const lang = rawLang;

  const pagePath = segments.slice(2).join("/");

  const fixedPath = pagePath ? `/${pagePath}` : "";

  // Pevné stránky
  const fixedMetadata = getFixedPageMetadata(fixedPath, lang);

  if (fixedMetadata) {
    return {
      status: 200,
      metadata: fixedMetadata,
    };
  }

  // Dynamické detaily
  if (segments.length === 4) {
    const section = segments[2];
    const rawId = segments[3];

    if (rawId && (section === "listings" || section === "news")) {
      const id = parsePublicId(rawId);

      if (id === null) {
        return notFound(lang);
      }

      const metadata =
        section === "listings"
          ? await getListingMetadata(id, lang)
          : await getNewsMetadata(id, lang);

      if (!metadata) {
        return notFound(lang);
      }

      return {
        status: 200,
        metadata,
      };
    }
  }

  return notFound(lang);
}
