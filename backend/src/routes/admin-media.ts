import { Router } from "express";
import { createUploadUrl } from "../services/media/mediaService.js";
import { requireRole } from "../middleware/auth.js";
import prisma from "../lib/db.js";
import { validateUploadedMedia } from "../services/media/validateUploadedMedia.js";
import { Prisma } from "@prisma/client";
import { validateBody } from "../middleware/validate.js";
import {
  completeMediaSchema,
  uploadUrlSchema,
} from "../validation/media.schema.js";
import { ADMIN_ROLES } from "../constants/roles.js";
import { NOT_UNIQUE_ERROR_CODE } from "../constants/prisma.js";

const MEDIA_VALIDATION_ERRORS = [
  "Invalid storage key",
  "Unsupported media type",
  "Invalid file size",
  "Uploaded file is empty or has unknown size",
  "Uploaded file has no content type",
  "Unsupported uploaded media type",
  "Uploaded file exceeds maximum size",
  "Uploaded file size does not match",
  "Uploaded file content type does not match",
  "Only images are allowed for news",
  "File exceeds maximum size",
];
const R2_NOT_FOUND_ERRORS = ["NotFound", "NoSuchKey"];

const router = Router();
router.use(requireRole(ADMIN_ROLES));

router.post("/upload-url", validateBody(uploadUrlSchema), async (req, res) => {
  try {
    const { fileName, contentType, size, resourceType, resourceKey } = req.body;

    const result = await createUploadUrl({
      fileName,
      contentType,
      size,
      resourceType,
      resourceKey,
    });

    return res.json(result);
  } catch (err) {
    console.error("Create R2 upload URL error:", err);

    return res.status(400).json({
      message: "Failed to create upload URL",
    });
  }
});

router.post(
  "/complete",
  validateBody(completeMediaSchema),
  async (req, res) => {
    try {
      const { storageKey, contentType, size } = req.body;

      const validatedMedia = await validateUploadedMedia({
        storageKey,
        expectedContentType: contentType,
        expectedSize: size,
      });

      const image = await prisma.obrazky.create({
        data: {
          url: "",
          klic_uloziste: validatedMedia.storageKey,
          mime_typ: validatedMedia.contentType,
          velikost: validatedMedia.size,
          docasne: true,
        },
        select: {
          id: true,
          klic_uloziste: true,
          mime_typ: true,
          velikost: true,
        },
      });

      return res.json({
        success: true,
        image: {
          id: image.id,
          storageKey: image.klic_uloziste,
          mimeType: image.mime_typ,
          size: image.velikost,
        },
      });
    } catch (err) {
      console.error("Complete R2 upload error:", err);

      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === NOT_UNIQUE_ERROR_CODE
      ) {
        return res.status(409).json({
          error: "Media already registered",
        });
      }

      if (err instanceof Error && R2_NOT_FOUND_ERRORS.includes(err.name)) {
        return res.status(400).json({
          error: "Uploaded file not found in R2",
        });
      }

      if (
        err instanceof Error &&
        MEDIA_VALIDATION_ERRORS.includes(err.message)
      ) {
        return res.status(400).json({
          error: err.message,
        });
      }

      return res.status(500).json({
        error: "Failed to complete media upload",
      });
    }
  },
);

export default router;
