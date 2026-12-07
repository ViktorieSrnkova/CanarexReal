import { Router } from "express";
import prisma from "../lib/db.js";
import {
  listingThumbnailSelect,
  listingDetailSelect,
  listingWithLang,
} from "../lib/prismaSelect.js";
import { detectLang } from "../middleware/detectLang.js";
import type { Prisma } from "@prisma/client";
import { optionalUser, type AuthRequest } from "../middleware/auth.js";
import { CZECH_LANG_ID } from "../constants.js";
import {
  PUBLISHED_LISTING_WHERE,
  publishedListingWhere,
} from "../services/SEO/publishedContent.service.js";
import { mapListingMedia } from "../utils/mediaUrls.js";
import { parsePublicId } from "../utils/parsePublicId.js";
import { createPaginationSchema } from "../utils/createPaginationSchema.js";
import { publicListingFiltersSchema } from "../validation/listingFilters.schema.js";

const router = Router();
router.use(detectLang);
const paginationSchema = createPaginationSchema(12, 200);

const toQueryString = (value: unknown) => {
  const rawValue = Array.isArray(value) ? value[0] : value;
  return typeof rawValue === "string" ? rawValue.trim() : "";
};

const normalizeArray = (value: unknown): unknown[] => {
  if (!value) return [];

  return Array.isArray(value) ? value : [value];
};

const toNumberArray = (value: unknown, min = 1): number[] => {
  const arr = normalizeArray(value);

  return arr
    .flatMap((v) =>
      typeof v === "string" && v.includes(",") ? v.split(",") : v,
    )
    .filter((v) => typeof v === "string" && /^\d+$/.test(v.trim()))
    .map(Number)
    .filter((v) => Number.isSafeInteger(v) && v >= min && v <= 2147483647);
};

const toValidNumber = (value: unknown): number | undefined => {
  if (typeof value !== "string" && typeof value !== "number") {
    return undefined;
  }

  if (typeof value === "string" && !value.trim()) {
    return undefined;
  }

  const num = Number(value);

  return Number.isSafeInteger(num) && num >= 0 ? num : undefined;
};

const toRange = (
  from?: unknown,
  to?: unknown,
): Prisma.IntFilter | undefined => {
  const gte = toValidNumber(from);
  const lte = toValidNumber(to);

  const filter: Prisma.IntFilter = {};

  if (gte !== undefined) filter.gte = gte;
  if (lte !== undefined) filter.lte = lte;

  return Object.keys(filter).length > 0 ? filter : undefined;
};

const toInFilter = (arr: unknown, min = 1): { in: number[] } | undefined => {
  const numbers = toNumberArray(arr, min);

  if (numbers.length === 0) return undefined;

  return { in: numbers };
};

const getQueryArray = (query: any, key: string) => {
  return query[key] ?? query[`${key}[]`];
};

const buildPublicListingsFilterFromQuery = (
  query: any,
): Prisma.inzeratyWhereInput => {
  const where: Prisma.inzeratyWhereInput = {};

  const types = toInFilter(getQueryArray(query, "type"));
  if (types) {
    where.typy_nemovitosti_id = types;
  }

  const price = toRange(query.priceFrom, query.priceTo);
  if (price) {
    where.cena_v_eur = price;
  }

  const size = toRange(query.sizeFrom, query.sizeTo);
  if (size) {
    where.velikost = size;
  }

  const bedrooms = toInFilter(getQueryArray(query, "bedrooms"), 0);
  if (bedrooms) {
    where.loznice = bedrooms;
  }

  const bathrooms = toInFilter(getQueryArray(query, "bathrooms"), 0);
  if (bathrooms) {
    where.koupelny = bathrooms;
  }
  const hideSold = toQueryString(query.hideSold) === "true";

  if (hideSold) {
    where.statusy_id = { not: 2 };
  }
  return where;
};

const SORT_MAP = {
  price_asc: { cena_v_eur: "asc" },
  price_desc: { cena_v_eur: "desc" },
  newest: { poradi: "desc" },
  default: { poradi: "desc" },
} satisfies Record<string, Prisma.inzeratyOrderByWithRelationInput>;

const buildOrderBy = (sort?: string) =>
  SORT_MAP[sort as keyof typeof SORT_MAP] ?? SORT_MAP.newest;

router.get("/fx-rates", async (req, res) => {
  try {
    const resFx = await fetch("https://api.frankfurter.app/latest?from=EUR", {
      redirect: "follow",
    });

    const text = await resFx.text();

    const data = JSON.parse(text);
    console.log("rates fetched");
    return res.json({
      CZK: data.rates?.CZK ?? null,
      GBP: data.rates?.GBP ?? null,
    });
  } catch (err) {
    console.log("FX endpoint crashed:", err);
    return res.status(500).json({
      message: "FX endpoint crashed",
    });
  }
});

router.get("/ranges", async (req, res) => {
  try {
    const { _min, _max } = await prisma.inzeraty.aggregate({
      where: PUBLISHED_LISTING_WHERE,
      _min: {
        cena_v_eur: true,
        velikost: true,
      },
      _max: {
        cena_v_eur: true,
        velikost: true,
      },
    });
    return res.json({ min: _min, max: _max });
  } catch (err) {
    console.error("Range fetch error:", err);
    return res.status(500).json({ message: "Range fetch error" });
  }
});

router.get("/", optionalUser, async (req: AuthRequest, res) => {
  //správné pořadí minimálních a maximálních hodnot filtrů, povolené řazení.
  try {
    const filters = publicListingFiltersSchema.safeParse(req.query);

    if (!filters.success) {
      return res.status(400).json({
        code: "VALIDATION_ERROR",
        errors: filters.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }
    const parsed = paginationSchema.safeParse(req.query);

    if (!parsed.success) {
      return res.status(400).json({
        message: "Invalid pagination",
      });
    }
    const { page, limit } = parsed.data;
    const skip = (page - 1) * limit;
    const langId = req.langId ?? CZECH_LANG_ID;
    const where = buildPublicListingsFilterFromQuery(req.query);
    const orderBy = buildOrderBy(req.query.sort as string);
    const userId = parsePublicId(String(req.user?.userId)) ?? undefined;

    const [thumbnails, total] = await Promise.all([
      prisma.inzeraty.findMany({
        skip,
        take: limit,
        orderBy,
        where: {
          ...listingWithLang(langId),
          ...where,
          ...PUBLISHED_LISTING_WHERE,
        },
        select: listingThumbnailSelect(langId, userId),
      }),

      prisma.inzeraty.count({
        where: {
          ...listingWithLang(langId),
          ...where,
          ...PUBLISHED_LISTING_WHERE,
        },
      }),
    ]);
    const mapped = thumbnails.map((thumbnail) => {
      const { uzivatelske_oblibene, ...rest } = thumbnail;

      return {
        ...mapListingMedia(rest),
        is_favorite: Boolean(userId && uzivatelske_oblibene?.length),
      };
    });

    return res.json({
      thumbnails: mapped,
      total,
    });
  } catch (err) {
    console.error("Thumbnails error:", err);
    return res.status(500).json({ message: "Thumbnails error" });
  }
});

router.get("/home", optionalUser, async (req: AuthRequest, res) => {
  try {
    const langId = req.langId ?? CZECH_LANG_ID;
    const userId = parsePublicId(String(req.user?.userId)) ?? undefined;
    const thumbnailsRaw = await prisma.inzeraty.findMany({
      where: {
        ...PUBLISHED_LISTING_WHERE,
        statusy_id: 1,
        inzeraty_preklady: {
          some: {
            jazyky_id: langId,
          },
        },
      },
      orderBy: { poradi: "desc" },
      take: 6,
      select: listingThumbnailSelect(langId, userId),
    });
    const thumbnails = thumbnailsRaw.map((item) => {
      const { uzivatelske_oblibene, ...rest } = item;

      return {
        ...mapListingMedia(rest),
        is_favorite: Boolean(userId && uzivatelske_oblibene?.length),
      };
    });
    return res.json({ thumbnails });
  } catch (err) {
    console.error("Home thumbnails error:", err);
    return res.status(500).json({ message: "Home thumbnails error" });
  }
});

router.get("/map", async (req, res) => {
  //Správné rozsahy filtrů a povolené hodnoty.
  try {
    const filters = publicListingFiltersSchema.safeParse(req.query);

    if (!filters.success) {
      return res.status(400).json({
        code: "VALIDATION_ERROR",
        errors: filters.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }
    const filter = buildPublicListingsFilterFromQuery(req.query);
    const langId = req.langId ?? CZECH_LANG_ID;

    const listings = await prisma.inzeraty.findMany({
      where: {
        ...listingWithLang(langId),
        ...filter,
        ...PUBLISHED_LISTING_WHERE,
        statusy_id: 1,
      },
      select: {
        index: true,
        cena_v_eur: true,
        adresy: {
          select: {
            lat: true,
            lng: true,
          },
        },
      },
    });

    const mapData = listings.map((listing) => ({
      index: listing.index,
      cena_v_eur: Number(listing.cena_v_eur),
      coordinates: {
        lat: Number(listing.adresy!.lat),
        lng: Number(listing.adresy!.lng),
      },
    }));

    return res.json({
      mapData,
      total: mapData.length,
    });
  } catch (err) {
    console.error("Map endpoint error:", err);

    return res.status(500).json({
      message: "Map endpoint error",
    });
  }
});

router.get("/thumb", optionalUser, async (req: AuthRequest, res) => {
  try {
    const hasId = req.query.id !== undefined;
    const hasIndex = req.query.index !== undefined;

    const id = parsePublicId(req.query.id);
    const index = parsePublicId(req.query.index);

    const userId = parsePublicId(String(req.user?.userId)) ?? undefined;
    const langId = req.langId ?? CZECH_LANG_ID;

    if (
      hasId === hasIndex ||
      (hasId && id === null) ||
      (hasIndex && index === null)
    ) {
      return res.status(400).json({
        code: "INVALID_QUERY",
      });
    }

    const where = {
      ...PUBLISHED_LISTING_WHERE,

      ...(id !== null ? { id } : { index: index! }),

      inzeraty_preklady: {
        some: {
          jazyky_id: langId,
        },
      },
    };

    const thumb = await prisma.inzeraty.findFirst({
      where,
      select: listingThumbnailSelect(langId, userId),
    });

    if (!thumb) {
      return res.status(404).json({
        code: "LISTING_NOT_AVAILABLE_IN_LANGUAGE",
      });
    }

    const isFavorite =
      Array.isArray(thumb.uzivatelske_oblibene) &&
      thumb.uzivatelske_oblibene.length > 0;

    return res.json({
      thumb: {
        ...mapListingMedia(thumb),
        is_favorite: isFavorite,
        uzivatelske_oblibene: undefined,
      },
    });
  } catch (err) {
    console.error("Listing thumb error:", err);

    return res.status(500).json({
      message: "Listing thumb error",
    });
  }
});

router.get("/:index", optionalUser, async (req: AuthRequest, res) => {
  try {
    const index = parsePublicId(req.params.index);

    if (index === null) {
      return res.status(404).json({
        code: "LISTING_NOT_FOUND",
        message: "Listing not found",
      });
    }
    const langId = req.langId ?? CZECH_LANG_ID;
    const userId = parsePublicId(String(req.user?.userId)) ?? undefined;

    const listing = await prisma.inzeraty.findFirst({
      where: publishedListingWhere(index, langId),
      select: listingDetailSelect(langId, userId),
    });
    if (!listing) {
      const existingListing = await prisma.inzeraty.findFirst({
        where: {
          index,
          ...PUBLISHED_LISTING_WHERE,
        },
        select: {
          id: true,
        },
      });

      if (existingListing) {
        return res.status(404).json({
          code: "LISTING_TRANSLATION_NOT_FOUND",
          message: "Listing is not available in this language",
        });
      }

      return res.status(404).json({
        code: "LISTING_NOT_FOUND",
        message: "Listing not found",
      });
    }

    const listingId = listing.id;
    const listingPictograms = await prisma.inzeraty_piktogramy.findMany({
      where: { inzeraty_id: listingId },
      select: { piktogramy_id: true },
    });

    const dynamicIds = listingPictograms.map((p) => p.piktogramy_id);

    const allIds = [...new Set([1, 2, 3, ...dynamicIds])];

    const pictograms = await prisma.piktogramy.findMany({
      where: { id: { in: allIds } },
      include: {
        obrazky: { select: { ikona_svg: true } },
        piktogramy_preklady: {
          where: { jazyky_id: langId },
          select: { nazev: true },
        },
      },
    });
    const result = pictograms.map((p) => ({
      id: p.id,
      name: p.piktogramy_preklady[0]?.nazev ?? null,
      iconSvg: p.obrazky?.ikona_svg ?? null,
    }));
    const FIXED = [1, 2, 3];
    const SPECIAL = 14;

    const ORDER = [4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 16];
    const orderMap = new Map(ORDER.map((id, i) => [id, i]));

    const fixedItems = result.filter((p) => FIXED.includes(p.id));
    const specialItem = result.find((p) => p.id === SPECIAL);
    const rest = result.filter(
      (p) => !FIXED.includes(p.id) && p.id !== SPECIAL,
    );

    rest.sort((a, b) => {
      const aOrder = orderMap.get(a.id) ?? 999;
      const bOrder = orderMap.get(b.id) ?? 999;
      return aOrder - bOrder;
    });

    const sortedPictograms = [
      ...fixedItems.sort((a, b) => a.id - b.id),
      ...(specialItem ? [specialItem] : []),
      ...rest,
    ];

    const response = {
      ...mapListingMedia(listing),
      inzeraty_piktogramy: sortedPictograms,
      is_favorite: !!userId && !!listing.uzivatelske_oblibene?.length,
    };

    return res.json({ listing: response });
  } catch (err) {
    console.error("Listing detail error:", err);
    return res.status(500).json({ message: "Listing detail error" });
  }
});

router.get("/:index/similar", optionalUser, async (req: AuthRequest, res) => {
  try {
    const index = parsePublicId(req.params.index);

    if (index === null) {
      return res.status(404).json({
        code: "LISTING_NOT_FOUND",
        message: "Listing not found",
      });
    }
    const langId = req.langId ?? CZECH_LANG_ID;
    const userId = parsePublicId(String(req.user?.userId)) ?? undefined;

    const baseListing = await prisma.inzeraty.findFirst({
      where: { index, ...PUBLISHED_LISTING_WHERE },
      select: {
        cena_v_eur: true,
        typy_nemovitosti_id: true,
      },
    });

    if (!baseListing) {
      return res.status(404).json({ message: "Listing not found" });
    }

    const minPrice = Math.floor(baseListing.cena_v_eur * 0.8);
    const maxPrice = Math.ceil(baseListing.cena_v_eur * 1.2);

    const candidates = await prisma.inzeraty.findMany({
      where: {
        index: { not: index },
        ...PUBLISHED_LISTING_WHERE,
        statusy_id: 1,
        typy_nemovitosti_id: baseListing.typy_nemovitosti_id,
        cena_v_eur: {
          gte: minPrice,
          lte: maxPrice,
        },
        inzeraty_preklady: {
          some: {
            jazyky_id: langId,
          },
        },
      },
      take: 20,
      select: listingThumbnailSelect(langId, userId),
    });

    const similar = candidates
      .map((item) => {
        const { uzivatelske_oblibene, ...rest } = item;

        return {
          ...mapListingMedia(rest),
          is_favorite: Boolean(userId && uzivatelske_oblibene?.length),
        };
      })
      .sort(() => Math.random() - 0.5)
      .slice(0, 5);

    return res.json({ similar });
  } catch (err) {
    console.error("Similar listings error:", err);
    return res.status(500).json({ message: "Similar listings error" });
  }
});

export default router;
