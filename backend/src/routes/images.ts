import { Router } from "express";
import prisma from "../lib/db.js";
import { detectLang } from "../middleware/detectLang.js";
import { buildR2PublicUrl } from "../utils/mediaUrls.js";
import { parsePublicId } from "../utils/parsePublicId.js";

const router = Router();

router.use(detectLang);

router.get("/images/:id", async (req, res) => {
  try {
    const id = parsePublicId(req.params.id);

    if (id === null) {
      return res.status(400).json({ message: "Invalid ID" });
    }

    const image = await prisma.obrazky.findUnique({
      where: { id },
      select: {
        data: true,
        klic_uloziste: true,
      },
    });

    if (!image) {
      return res.status(404).send("Not found");
    }

    if (image.klic_uloziste) {
      const mediaUrl = buildR2PublicUrl(image.klic_uloziste);

      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");

      return res.redirect(301, mediaUrl);
    }

    if (image.data) {
      res.setHeader("Content-Type", "image/webp");
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      res.setHeader("Content-Length", image.data.length);

      return res.send(Buffer.from(image.data));
    }

    return res.status(404).send("Not found");
  } catch (err) {
    console.error("Failed to load media:", err);

    return res.status(500).json({
      error: "Failed to load image",
    });
  }
});

export default router;
