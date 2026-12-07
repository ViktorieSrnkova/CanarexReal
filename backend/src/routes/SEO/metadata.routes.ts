import { Router } from "express";

import { resolvePageMetadata } from "../../services/SEO/resolvePageMetadata.service.js";
import { pagePathSchema } from "../../validation/seo.schema.js";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const resultPath = pagePathSchema.safeParse(req.query.path);

    if (!resultPath.success) {
      return res.status(400).json({
        message: "Invalid page path",
      });
    }

    const result = await resolvePageMetadata(resultPath.data);

    res.setHeader("Cache-Control", "no-cache");

    return res.status(result.status).json(result);
  } catch (error) {
    console.error("SEO metadata request failed:", error);

    res.setHeader("Cache-Control", "no-store");

    return res.status(500).json({
      message: "Internal server error",
    });
  }
});

export default router;
