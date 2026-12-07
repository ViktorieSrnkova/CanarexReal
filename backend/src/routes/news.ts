import { Router } from "express";
import prisma from "../lib/db.js";
import { detectLang, type PublicRequest } from "../middleware/detectLang.js";
import {
  newsWithLangWhere,
  VISIBLE_NEWS,
  publishedNewsWhere,
} from "../services/SEO/publishedContent.service.js";
import { getPublicMediaUrl } from "../utils/mediaUrls.js";
import { parsePublicId } from "../utils/parsePublicId.js";
import { CZECH_LANG_ID } from "../constants.js";
import { createPaginationSchema } from "../utils/createPaginationSchema.js";
import {
  HALVED_PUBLIC_LIMIT,
  MAX_PUBLIC_LIMIT,
} from "../constants/pagination.js";

const router = Router();
router.use(detectLang);
const paginationSchema = createPaginationSchema(
  HALVED_PUBLIC_LIMIT,
  MAX_PUBLIC_LIMIT,
);

router.get("/", async (req: PublicRequest, res) => {
  try {
    const parsed = paginationSchema.safeParse(req.query);

    if (!parsed.success) {
      return res.status(400).json({
        message: "Invalid pagination parameters",
      });
    }

    const { page, limit } = parsed.data;
    const skip = (page - 1) * limit;
    const langId = req.langId ?? CZECH_LANG_ID;
    const [thumbnails, total] = await Promise.all([
      prisma.aktuality.findMany({
        skip,
        take: limit,
        orderBy: {
          datum_vytvoreni: "desc",
        },
        where: {
          viditelnost: true,
          ...newsWithLangWhere(langId),
        },
        select: {
          id: true,
          datum_vytvoreni: true,

          aktuality_preklady: {
            where: { jazyky_id: langId },
            select: {
              titulek: true,
            },
            take: 1,
          },

          obrazky: {
            orderBy: { poradi: "asc" },
            take: 1,
            select: {
              id: true,
              klic_uloziste: true,
              mime_typ: true,
              obrazky_preklady: {
                where: { jazyky_id: langId },
                take: 1,
                select: {
                  alt_text: true,
                },
              },
            },
          },
        },
      }),
      prisma.aktuality.count({
        where: {
          viditelnost: true,
          ...newsWithLangWhere(langId),
        },
      }),
    ]);

    const normalized = thumbnails.map((item) => {
      const img = item.obrazky?.[0];
      const imgTr = img?.obrazky_preklady?.[0];

      return {
        id: item.id,
        datum_vytvoreni: item.datum_vytvoreni,
        titulek: item.aktuality_preklady?.[0]?.titulek ?? null,

        image: img
          ? {
              id: img.id,
              url: getPublicMediaUrl(img),
              mime_typ: img.mime_typ,
              alt: imgTr?.alt_text ?? null,
            }
          : null,
      };
    });
    return res.json({ thumbnails: normalized, total });
  } catch (err) {
    console.error("News thumbnails error:", err);
    return res.status(500).json({
      message: "News thumbnails error",
    });
  }
});

router.get("/:id", async (req: PublicRequest, res) => {
  try {
    const id = parsePublicId(req.params.id);

    if (id === null) {
      return res.status(404).json({
        code: "NEWS_NOT_FOUND",
        message: "News not found",
      });
    }

    const langId = req.langId ?? CZECH_LANG_ID;

    const news = await prisma.aktuality.findFirst({
      where: publishedNewsWhere(id, langId),
      select: {
        id: true,
        datum_vytvoreni: true,
        aktuality_preklady: {
          where: { jazyky_id: langId },
          select: {
            titulek: true,
            text: true,
          },
          take: 1,
        },
        obrazky: {
          where: { poradi: 0 },
          take: 1,
          select: {
            id: true,
            klic_uloziste: true,
            mime_typ: true,
            obrazky_preklady: {
              where: { jazyky_id: langId },
              take: 1,
              select: {
                alt_text: true,
              },
            },
          },
        },
      },
    });

    if (!news) {
      const existingNews = await prisma.aktuality.findFirst({
        where: {
          id,
          ...VISIBLE_NEWS,
        },
        select: {
          id: true,
        },
      });

      if (existingNews) {
        return res.status(404).json({
          code: "NEWS_TRANSLATION_NOT_FOUND",
          message: "News is not available in this language",
        });
      }

      return res.status(404).json({
        code: "NEWS_NOT_FOUND",
        message: "News not found",
      });
    }
    const img = news.obrazky[0];
    const formatted = {
      id: news.id,
      datum_vytvoreni: news.datum_vytvoreni,

      titulek: news.aktuality_preklady[0]?.titulek ?? null,
      text: news.aktuality_preklady[0]?.text ?? null,

      obrazek: img
        ? {
            id: img.id,
            url: getPublicMediaUrl(img),
            mime_typ: img.mime_typ,
            alt: img.obrazky_preklady[0]?.alt_text ?? null,
          }
        : null,
    };

    return res.json(formatted);
  } catch (err) {
    console.error("News detail error:", err);
    return res.status(500).json({ message: "News detail error" });
  }
});

export default router;
