import { Router } from "express";

import { resolvePageMetadata } from "../../services/SEO/resolvePageMetadata.service.js";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const path = req.query.path;

    if (
      typeof path !== "string" ||
      !path.startsWith("/") ||
      path.startsWith("//") ||
      path.includes("?") ||
      path.includes("#") ||
      path.length > 2048
    ) {
      return res.status(400).json({
        message: "Invalid page path",
      });
    }

    const result = await resolvePageMetadata(path);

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
