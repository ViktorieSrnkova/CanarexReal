import type { Prisma } from "@prisma/client";
import prisma from "../../lib/db.js";
import {
  getLangCode,
  isLangId,
  SUPPORTED_LANG_IDS,
  type LangId,
} from "../../config/languages.js";
import { PAGE_ROUTES } from "../../config/pageRoutes.js";
import { buildListingPath, buildNewsPath } from "../../utils/publicUrls.js";
import type {
  ListingIndexableUrl,
  UrlAlternate,
  IndexableUrl,
  NewsIndexableUrl,
} from "../../types/seo.js";
import { listingWithLang } from "../../lib/prismaSelect.js";

export const PUBLISHED_LISTING_WHERE = {
  reprezentativni: true,
} satisfies Prisma.inzeratyWhereInput;

export const PUBLISHED_NEWS_WHERE = {
  viditelnost: true,
} satisfies Prisma.aktualityWhereInput;

export function publishedListingWhere(
  index: number,
  langId: LangId,
): Prisma.inzeratyWhereInput {
  return {
    ...PUBLISHED_LISTING_WHERE,
    ...listingWithLang(langId),
    index,
  };
}

export function publishedNewsWhere(
  id: number,
  langId: LangId,
): Prisma.aktualityWhereInput {
  return {
    ...PUBLISHED_NEWS_WHERE,
    ...newsWithLangWhere(langId),
    id,
  };
}

export function newsWithLangWhere(langId: LangId): Prisma.aktualityWhereInput {
  return {
    aktuality_preklady: {
      some: {
        jazyky_id: langId,
      },
    },
  };
}

export async function getPublishedListing(index: number, langId: LangId) {
  if (!Number.isSafeInteger(index) || index <= 0 || index > 2147483647) {
    return null;
  }

  return prisma.inzeraty.findFirst({
    where: publishedListingWhere(index, langId),

    select: {
      id: true,
      index: true,

      cena_v_eur: true,
      loznice: true,
      koupelny: true,
      velikost: true,

      statusy_id: true,
      typy_nemovitosti_id: true,

      datum_vytvoreni: true,
      datum_zmeny: true,

      inzeraty_preklady: {
        where: {
          jazyky_id: langId,
        },
        take: 1,
        select: {
          titulek: true,
          popis: true,
        },
      },

      typy_nemovitosti: {
        select: {
          typy_nemovitosti_preklady: {
            where: {
              jazyky_id: langId,
            },
            take: 1,
            select: {
              nazev: true,
            },
          },
        },
      },

      adresy: {
        select: {
          ulice: true,
          cislo_popisne: true,
          lokace: true,
          mesto: true,
          smerovaci_cislo: true,
          lat: true,
          lng: true,

          staty: {
            select: {
              kod: true,
            },
          },
        },
      },

      obrazky: {
        where: {
          mime_typ: {
            startsWith: "image/",
          },
        },

        orderBy: {
          poradi: "asc",
        },

        take: 5,

        select: {
          id: true,
          mime_typ: true,
          klic_uloziste: true,
        },
      },
    },
  });
}

export async function getAvailableListingLanguages(
  index: number,
): Promise<LangId[]> {
  if (!Number.isSafeInteger(index) || index <= 0 || index > 2147483647) {
    return [];
  }
  const listing = await prisma.inzeraty.findFirst({
    where: {
      ...PUBLISHED_LISTING_WHERE,
      index,
    },
    select: {
      inzeraty_preklady: {
        where: {
          jazyky_id: {
            in: SUPPORTED_LANG_IDS,
          },
        },
        select: {
          jazyky_id: true,
        },
      },
    },
  });

  if (!listing) {
    return [];
  }

  return listing.inzeraty_preklady
    .map((translation) => translation.jazyky_id)
    .filter(isLangId);
}

export async function getPublishedListingUrls(): Promise<
  ListingIndexableUrl[]
> {
  const listings = await prisma.inzeraty.findMany({
    where: {
      ...PUBLISHED_LISTING_WHERE,

      inzeraty_preklady: {
        some: {
          jazyky_id: {
            in: SUPPORTED_LANG_IDS,
          },
        },
      },
    },

    select: {
      index: true,
      datum_zmeny: true,

      inzeraty_preklady: {
        where: {
          jazyky_id: {
            in: SUPPORTED_LANG_IDS,
          },
        },
        select: {
          jazyky_id: true,
        },
      },
    },

    orderBy: {
      index: "asc",
    },
  });

  return listings.flatMap((listing) => {
    const langIds = listing.inzeraty_preklady
      .map((translation) => translation.jazyky_id)
      .filter(isLangId);

    const alternates: UrlAlternate[] = langIds.map((langId) => ({
      lang: getLangCode(langId),
      path: buildListingPath(listing.index, langId),
    }));

    return langIds.map((langId) => ({
      index: listing.index,
      langId,
      lang: getLangCode(langId),

      path: buildListingPath(listing.index, langId),

      lastmod: listing.datum_zmeny.toISOString(),

      alternates,
    }));
  });
}

export async function getPublishedNews(id: number, langId: LangId) {
  if (!Number.isSafeInteger(id) || id <= 0 || id > 2147483647) {
    return null;
  }

  return prisma.aktuality.findFirst({
    where: publishedNewsWhere(id, langId),

    select: {
      id: true,
      datum_vytvoreni: true,

      aktuality_preklady: {
        where: {
          jazyky_id: langId,
        },
        select: {
          titulek: true,
          text: true,
        },
      },

      obrazky: {
        where: {
          poradi: 0,
          mime_typ: {
            startsWith: "image/",
          },
        },
        take: 1,
        select: {
          id: true,
          mime_typ: true,
          klic_uloziste: true,
        },
      },
    },
  });
}

export async function getAvailableNewsLanguages(id: number): Promise<LangId[]> {
  if (!Number.isSafeInteger(id) || id <= 0 || id > 2147483647) {
    return [];
  }
  const news = await prisma.aktuality.findFirst({
    where: {
      ...PUBLISHED_NEWS_WHERE,
      id,
    },
    select: {
      aktuality_preklady: {
        where: {
          jazyky_id: {
            in: SUPPORTED_LANG_IDS,
          },
        },
        select: {
          jazyky_id: true,
        },
      },
    },
  });

  return (
    news?.aktuality_preklady
      .map((translation) => translation.jazyky_id)
      .filter(isLangId) ?? []
  );
}

export async function getPublishedNewsUrls(): Promise<NewsIndexableUrl[]> {
  const news = await prisma.aktuality.findMany({
    where: {
      ...PUBLISHED_NEWS_WHERE,

      aktuality_preklady: {
        some: {
          jazyky_id: {
            in: SUPPORTED_LANG_IDS,
          },
        },
      },
    },

    select: {
      id: true,

      aktuality_preklady: {
        where: {
          jazyky_id: {
            in: SUPPORTED_LANG_IDS,
          },
        },
        select: {
          jazyky_id: true,
        },
      },
    },

    orderBy: {
      id: "asc",
    },
  });

  return news.flatMap((item) => {
    const langIds = item.aktuality_preklady
      .map((translation) => translation.jazyky_id)
      .filter(isLangId);

    const alternates: UrlAlternate[] = langIds.map((langId) => ({
      lang: getLangCode(langId),
      path: buildNewsPath(item.id, langId),
    }));

    return langIds.map((langId) => ({
      id: item.id,
      langId,
      lang: getLangCode(langId),
      path: buildNewsPath(item.id, langId),
      alternates,
    }));
  });
}

export function getIndexablePageUrls(): IndexableUrl[] {
  return PAGE_ROUTES.filter(
    (page) => page.indexable && !page.requiresAuth,
  ).flatMap((page) => {
    const alternates = page.languages.map((lang) => ({
      lang,
      path: `/${lang}${page.path}`,
    }));

    return alternates.map((alternate) => ({
      ...alternate,
      alternates,
    }));
  });
}
