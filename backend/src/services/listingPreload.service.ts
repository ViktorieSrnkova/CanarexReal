import { getListingImagePreload } from "../config/imagePreloads.js";
import prisma from "../lib/db.js";
import { listingWithLang } from "../lib/prismaSelect.js";
import type { ResponsiveImagePreload } from "../types/seo.js";
import { getPublicMediaUrl } from "../utils/mediaUrls.js";
import {
  buildOrderBy,
  buildPublicListingsFilterFromQuery,
} from "./listings/publicListingFilters.js";
import { VISIBLE_LISTINGS } from "./SEO/publishedContent.service.js";

export async function getFirstListingPreload(
  langId: number,
): Promise<ResponsiveImagePreload | undefined> {
  try {
    const listing = await prisma.inzeraty.findFirst({
      orderBy: buildOrderBy("default"),

      where: {
        ...listingWithLang(langId),
        ...buildPublicListingsFilterFromQuery({}),
        ...VISIBLE_LISTINGS,
      },

      select: {
        obrazky: {
          where: { poradi: 0 },
          take: 1,
          select: {
            id: true,
            klic_uloziste: true,
            mime_typ: true,
          },
        },
      },
    });

    const image = listing?.obrazky[0];

    if (!image || !image.mime_typ?.startsWith("image/")) {
      return undefined;
    }

    const url = getPublicMediaUrl(image);

    return url ? getListingImagePreload(url) : undefined;
  } catch (error) {
    console.error("Listing image preload failed:", error);

    return undefined;
  }
}
