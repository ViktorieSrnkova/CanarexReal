import { Router } from "express";
import prisma from "../lib/db.js";
import {
  listingThumbnailSelect,
  listingDetailSelect,
  listingWithLang,
} from "../lib/prismaSelect.js";
import { detectLang } from "../middleware/detectLang.js";
import { optionalUser, type AuthRequest } from "../middleware/auth.js";
import {
  CZECH_LANG_ID,
  FOR_SALE_STATUS_ID,
  HIGH_PRICE_BOUND_MULTIPLIER,
  LOWER_PRICE_BOUND_MULTIPLIER,
  SIMILAR_LISTINGS_LIMIT,
} from "../constants.js";
import {
  VISIBLE_LISTINGS,
  publishedListingWhere,
} from "../services/SEO/publishedContent.service.js";
import { mapListingMedia } from "../utils/mediaUrls.js";
import { parsePublicId } from "../utils/parsePublicId.js";
import { createPaginationSchema } from "../utils/createPaginationSchema.js";
import { publicListingFiltersSchema } from "../validation/listingFilters.schema.js";
import {
  buildPublicListingsFilterFromQuery,
  buildOrderBy,
} from "../services/listings/publicListingFilters.js";
import { getFxRates } from "../services/fxRates.service.js";
import {
  FULL_PUBLIC_LIMIT,
  HALVED_PUBLIC_LIMIT,
  MAX_PUBLIC_LIMIT,
} from "../constants/pagination.js";

const router = Router();
router.use(detectLang);
const paginationSchema = createPaginationSchema();

router.get("/fx-rates", async (_req, res) => {
  try {
    const rates = await getFxRates();

    return res.json(rates);
  } catch (err) {
    console.error("[FX] Endpoint failed:", err);

    return res.status(503).json({
      message: "Exchange rates are temporarily unavailable",
    });
  }
});

router.get("/ranges", async (req, res) => {
  try {
    const { _min, _max } = await prisma.inzeraty.aggregate({
      where: VISIBLE_LISTINGS,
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
          ...VISIBLE_LISTINGS,
        },
        select: listingThumbnailSelect(langId, userId),
      }),

      prisma.inzeraty.count({
        where: {
          ...listingWithLang(langId),
          ...where,
          ...VISIBLE_LISTINGS,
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
        ...VISIBLE_LISTINGS,
        statusy_id: FOR_SALE_STATUS_ID,
        inzeraty_preklady: {
          some: {
            jazyky_id: langId,
          },
        },
      },
      orderBy: { poradi: "desc" },
      take: HALVED_PUBLIC_LIMIT,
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
        ...VISIBLE_LISTINGS,
        statusy_id: FOR_SALE_STATUS_ID,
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
      ...VISIBLE_LISTINGS,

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
          ...VISIBLE_LISTINGS,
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
      where: { index, ...VISIBLE_LISTINGS },
      select: {
        cena_v_eur: true,
        typy_nemovitosti_id: true,
      },
    });

    if (!baseListing) {
      return res.status(404).json({ message: "Listing not found" });
    }

    const minPrice = Math.floor(
      baseListing.cena_v_eur * LOWER_PRICE_BOUND_MULTIPLIER,
    );
    const maxPrice = Math.ceil(
      baseListing.cena_v_eur * HIGH_PRICE_BOUND_MULTIPLIER,
    );

    const candidates = await prisma.inzeraty.findMany({
      where: {
        index: { not: index },
        ...VISIBLE_LISTINGS,
        statusy_id: FOR_SALE_STATUS_ID,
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
      take: FULL_PUBLIC_LIMIT,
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
      .slice(0, SIMILAR_LISTINGS_LIMIT);

    return res.json({ similar });
  } catch (err) {
    console.error("Similar listings error:", err);
    return res.status(500).json({ message: "Similar listings error" });
  }
});

export default router;
