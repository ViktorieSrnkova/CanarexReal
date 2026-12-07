import { Router } from "express";
import { requireRole, type AuthRequest } from "../middleware/auth.js";
import prisma from "../lib/db.js";

import {
  attachEditorImages,
  extractAllEditorMediaIds,
  validateEditorImages,
} from "../utils/editorImagesHelper.js";
import {
  attachMainImage,
  saveMainImageAlts,
} from "../utils/mainImageHelper.js";
import { saveTranslations } from "../utils/saveTranslationsHelper.js";
import { parsePublicId } from "../utils/parsePublicId.js";
import { createNewsSchema, editNewsSchema } from "../validation/news.schema.js";
import { validateBody } from "../middleware/validate.js";
import { z } from "zod";
import { ADMIN_ROLES } from "../constants/roles.js";

const router = Router();
router.use(requireRole(ADMIN_ROLES));

const langIdMap: Record<string, number> = {
  cs: 2,
  en: 1,
  sk: 3,
};

router.get("/", async (req: AuthRequest, res) => {
  try {
    const news = await prisma.aktuality.findMany({
      orderBy: {
        datum_vytvoreni: "desc",
      },
      select: {
        id: true,
        datum_vytvoreni: true,
        viditelnost: true,

        aktuality_preklady: {
          select: {
            titulek: true,
            text: true,
            jazyky_id: true,
          },
        },

        obrazky: {
          orderBy: { poradi: "asc" },
          take: 1,
          select: {
            id: true,
            poradi: true,
            mime_typ: true,
            klic_uloziste: true,
            obrazky_preklady: {
              select: {
                alt_text: true,
                jazyky_id: true,
              },
            },
          },
        },
      },
    });

    return res.json({ news });
  } catch (err) {
    console.error("Admin news fetch error:", err);
    return res.status(500).json({
      message: "Admin news fetch error",
    });
  }
});
router.post("/", validateBody(createNewsSchema), async (req, res) => {
  try {
    const {
      visible,
      translations: translationsObj,
      mainImageId,
    } = req.body as z.infer<typeof createNewsSchema>;

    const editorImageIds = extractAllEditorMediaIds(translationsObj);

    if (editorImageIds.includes(mainImageId)) {
      return res.status(400).json({
        message: "Main image cannot also be an editor image",
      });
    }

    const aktualita = await prisma.$transaction(async (tx) => {
      await validateEditorImages(editorImageIds, undefined, tx);

      const aktualita = await tx.aktuality.create({
        data: {
          viditelnost: visible,
        },
      });

      await saveTranslations({
        tx,
        aktualitaId: aktualita.id,
        translationsObj,
        langIdMap,
      });

      await attachMainImage({
        tx,
        imageId: mainImageId,
        aktualitaId: aktualita.id,
      });

      await attachEditorImages({
        tx,
        mediaIds: editorImageIds,
        aktualitaId: aktualita.id,
      });

      await saveMainImageAlts({
        tx,
        imageId: mainImageId,
        translationsObj,
        langIdMap,
      });

      return aktualita;
    });

    return res.json({
      success: true,
      aktuality_id: aktualita.id,
    });
  } catch (err) {
    if (
      err instanceof Error &&
      ["INVALID_MAIN_IMAGE", "INVALID_EDITOR_IMAGES"].includes(err.message)
    ) {
      return res.status(400).json({
        code: err.message,
      });
    }

    console.error("Create news error:", err);

    return res.status(500).json({
      message: "Failed to create news",
    });
  }
});

router.put("/:id", validateBody(editNewsSchema), async (req, res) => {
  try {
    const id = parsePublicId(req.params.id);

    if (id === null) {
      return res.status(400).json({
        message: "Invalid ID",
      });
    }

    const {
      visible,
      translations: translationsObj,
      mainImageId,
      existingImageId,
    } = req.body as z.infer<typeof editNewsSchema>;

    const referencedEditorMediaIds = extractAllEditorMediaIds(translationsObj);

    const finalMainImageId = mainImageId ?? existingImageId;

    if (finalMainImageId === undefined) {
      return res.status(400).json({
        message: "Main image is required",
      });
    }

    if (referencedEditorMediaIds.includes(finalMainImageId)) {
      return res.status(400).json({
        message: "Main image cannot also be an editor image",
      });
    }

    await prisma.$transaction(async (tx) => {
      const aktualita = await tx.aktuality.findUnique({
        where: { id },
        select: { id: true },
      });

      if (!aktualita) {
        throw new Error("NEWS_NOT_FOUND");
      }

      const currentImages = await tx.obrazky.findMany({
        where: {
          aktuality_id: id,
        },
        select: {
          id: true,
          poradi: true,
        },
      });

      const currentMainImage = currentImages.find(
        (image) => image.poradi === 0,
      );

      const currentEditorImageIds = currentImages
        .filter((image) => image.poradi === null)
        .map((image) => image.id);

      if (
        existingImageId !== undefined &&
        existingImageId !== currentMainImage?.id
      ) {
        throw new Error("INVALID_MAIN_IMAGE");
      }

      await validateEditorImages(referencedEditorMediaIds, id, tx);

      await tx.aktuality.update({
        where: { id },
        data: {
          viditelnost: visible,
        },
      });

      await tx.aktuality_preklady.deleteMany({
        where: {
          aktuality_id: id,
        },
      });

      await saveTranslations({
        tx,
        aktualitaId: id,
        translationsObj,
        langIdMap,
      });

      if (mainImageId !== undefined) {
        if (currentMainImage) {
          await tx.obrazky.update({
            where: {
              id: currentMainImage.id,
            },
            data: {
              aktuality_id: null,
              docasne: true,
              poradi: null,
            },
          });
        }

        await attachMainImage({
          tx,
          imageId: mainImageId,
          aktualitaId: id,
        });
      }

      await attachEditorImages({
        tx,
        mediaIds: referencedEditorMediaIds,
        aktualitaId: id,
      });

      const imagesToDetach = currentEditorImageIds.filter(
        (imageId) => !referencedEditorMediaIds.includes(imageId),
      );

      if (imagesToDetach.length > 0) {
        await tx.obrazky.updateMany({
          where: {
            id: {
              in: imagesToDetach,
            },
            aktuality_id: id,
          },
          data: {
            aktuality_id: null,
            docasne: true,
            poradi: null,
          },
        });
      }

      await saveMainImageAlts({
        tx,
        imageId: finalMainImageId,
        translationsObj,
        langIdMap,
      });
    });

    return res.json({
      success: true,
      aktuality_id: id,
    });
  } catch (err) {
    if (err instanceof Error) {
      if (err.message === "NEWS_NOT_FOUND") {
        return res.status(404).json({
          message: "News not found",
        });
      }

      if (
        ["INVALID_MAIN_IMAGE", "INVALID_EDITOR_IMAGES"].includes(err.message)
      ) {
        return res.status(400).json({
          code: err.message,
        });
      }
    }

    console.error("Failed to update news:", err);

    return res.status(500).json({
      message: "Failed to update news",
    });
  }
});
router.delete("/:id", async (req, res) => {
  try {
    const id = parsePublicId(req.params.id);

    if (id === null) {
      return res.status(400).json({
        message: "Invalid ID",
      });
    }

    await prisma.$transaction(async (tx) => {
      const aktualita = await tx.aktuality.findUnique({
        where: { id },
        select: { id: true },
      });

      if (!aktualita) {
        throw new Error("NEWS_NOT_FOUND");
      }

      await tx.obrazky.updateMany({
        where: {
          aktuality_id: id,
        },
        data: {
          docasne: true,
          aktuality_id: null,
          poradi: null,
        },
      });

      await tx.aktuality.delete({
        where: { id },
      });
    });

    return res.json({
      success: true,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "NEWS_NOT_FOUND") {
      return res.status(404).json({
        message: "News not found",
      });
    }

    console.error("Failed to delete news:", err);

    return res.status(500).json({
      message: "Failed to delete news",
    });
  }
});
router.patch("/:id/visibility", async (req, res) => {
  try {
    const id = parsePublicId(req.params.id);

    if (id === null) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const aktualita = await prisma.aktuality.findUnique({
      where: { id },
    });

    if (!aktualita) {
      return res.status(404).json({ error: "Not found" });
    }

    const updated = await prisma.aktuality.update({
      where: { id },
      data: { viditelnost: !aktualita.viditelnost },
    });

    return res.json(updated);
  } catch (err) {
    console.error("Failed to update visibility:", err);
    return res.status(500).json({
      message: "Failed to update visibility",
    });
  }
});

export default router;
