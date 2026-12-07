import { Router } from "express";
import prisma from "../lib/db.js";
import { requireUser, type AuthRequest } from "../middleware/auth.js";
import {
  listingThumbnailSelect,
  listingWithLang,
} from "../lib/prismaSelect.js";
import { mapListingMedia } from "../utils/mediaUrls.js";
import { VISIBLE_LISTINGS } from "../services/SEO/publishedContent.service.js";
import { parsePublicId } from "../utils/parsePublicId.js";
import { CZECH_LANG_ID } from "../constants.js";
import { createPaginationSchema } from "../utils/createPaginationSchema.js";
import { validateBody } from "../middleware/validate.js";
import { favoriteSchema } from "../validation/common.schema.js";
import {
  FULL_PUBLIC_LIMIT,
  MAX_PUBLIC_LIMIT,
} from "../constants/pagination.js";

const router = Router();

router.use(requireUser);
const paginationSchema = createPaginationSchema();

router.post(
  "/",
  validateBody(favoriteSchema),
  async (req: AuthRequest, res) => {
    try {
      const userId = parsePublicId(String(req.user!.userId));
      const listingId = req.body.listing_id;

      if (userId === null) {
        return res.status(401).json({
          message: "Invalid userId",
        });
      }

      const listing = await prisma.inzeraty.findFirst({
        where: {
          id: listingId,
          ...VISIBLE_LISTINGS,
        },
        select: {
          id: true,
        },
      });

      if (!listing) {
        return res.status(404).json({
          message: "Listing not found",
        });
      }

      const favorite = await prisma.uzivatelske_oblibene.upsert({
        where: {
          uzivatele_id_inzeraty_id: {
            uzivatele_id: userId,
            inzeraty_id: listingId,
          },
        },
        create: {
          inzeraty_id: listingId,
          uzivatele_id: userId,
        },
        update: {},
      });

      return res.json({
        message: "Added to favorites",
        favorite,
      });
    } catch (err) {
      console.error("Favorites error:", err);

      return res.status(500).json({
        message: "Favorites error",
      });
    }
  },
);

router.delete("/:listing_id", async (req: AuthRequest, res) => {
  try {
    const userId = parsePublicId(String(req.user!.userId));
    const listingId = parsePublicId(req.params.listing_id);

    if (userId === null) {
      return res.status(400).json({ message: "Invalid userId" });
    }
    if (listingId === null) {
      return res.status(400).json({ message: "Invalid listing_id" });
    }
    const existing = await prisma.uzivatelske_oblibene.findUnique({
      where: {
        uzivatele_id_inzeraty_id: {
          uzivatele_id: userId,
          inzeraty_id: listingId,
        },
      },
    });

    if (!existing)
      return res.status(404).json({ message: "Favorite not found" });

    const unfavorite = await prisma.uzivatelske_oblibene.delete({
      where: {
        uzivatele_id_inzeraty_id: {
          uzivatele_id: userId,
          inzeraty_id: listingId,
        },
      },
    });

    res.json({ message: "Removed from favorites", unfavorite });
  } catch (err) {
    console.error("Favorites removing error:", err);
    return res.status(500).json({ message: "Favorites removing error" });
  }
});

router.get("/", async (req: AuthRequest, res) => {
  try {
    const parsed = paginationSchema.safeParse(req.query);

    if (!parsed.success) {
      return res.status(400).json({
        message: "Invalid pagination",
      });
    }
    const { page, limit } = parsed.data;
    const skip = (page - 1) * limit;
    const userId = parsePublicId(String(req.user!.userId));
    if (userId === null) {
      return res.status(400).json({ message: "Invalid user ID" });
    }
    const langId = req.langId ?? CZECH_LANG_ID;
    const where = {
      uzivatele_id: userId,
      inzeraty: {
        ...VISIBLE_LISTINGS,
        ...listingWithLang(langId),
      },
    };

    const [favorites, total] = await Promise.all([
      prisma.uzivatelske_oblibene.findMany({
        skip,
        take: limit,
        where,
        orderBy: { datum_vytvoreni: "desc" },
        select: {
          inzeraty: {
            select: listingThumbnailSelect(langId, userId),
          },
        },
      }),

      prisma.uzivatelske_oblibene.count({
        where,
      }),
    ]);

    const mapped = favorites.map((favorite) => {
      const { uzivatelske_oblibene, ...rest } = favorite.inzeraty;

      return {
        ...mapListingMedia(rest),
        is_favorite: true,
      };
    });

    res.json({
      thumbnails: mapped,
      total,
    });
  } catch (err) {
    console.error("Favorites fetching error:", err);
    return res.status(500).json({
      message: "Favorites fetching error",
    });
  }
});

export default router;
