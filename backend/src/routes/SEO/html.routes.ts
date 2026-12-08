import { Router, type RequestHandler } from "express";

import { resolvePageMetadata } from "../../services/SEO/resolvePageMetadata.service.js";
import { renderHtml } from "../../services/SEO/html.service.js";
import { pagePathSchema } from "../../validation/seo.schema.js";
import { PATH_NAME_LIMIT } from "../../constants.js";
import { getLangId } from "../../config/languages.js";
import { getFirstListingPreload } from "../../services/listingPreload.service.js";

const router = Router();

const renderPage: RequestHandler = async (req, res) => {
  try {
    const pathname =
      req.path === "/__render-page" ? req.get("X-Original-Path") : req.path;

    if (!pathname || pathname.length > PATH_NAME_LIMIT) {
      return res.status(400).send("Invalid page path");
    }

    const pagePath = pathname.split("?")[0] ?? "/";

    const resultPath = pagePathSchema.safeParse(pagePath);

    if (!resultPath.success) {
      return res.status(400).send("Invalid page path");
    }

    const { status, metadata } = await resolvePageMetadata(resultPath.data);

    const normalizedPath = resultPath.data.replace(/\/+$/, "");

    const originalUrl = new URL(
      req.get("X-Original-Path") || req.originalUrl,
      "https://canarexreal.com",
    );

    if (
      status === 200 &&
      normalizedPath === `/${metadata.lang}/listings` &&
      originalUrl.search === ""
    ) {
      const preload = await getFirstListingPreload(getLangId(metadata.lang));

      if (preload) {
        metadata.preloadImages = [...(metadata.preloadImages ?? []), preload];
      }
    }

    const html = await renderHtml(metadata);

    res.setHeader("Cache-Control", "no-cache");

    if (metadata.noindex) {
      res.setHeader("X-Robots-Tag", "noindex, follow");
    }

    return res.status(status).type("html").send(html);
  } catch (error) {
    console.error("HTML rendering failed:", error);

    res.setHeader("Cache-Control", "no-store");

    return res.status(500).type("text/plain").send("Internal server error");
  }
};

router.get("/__render-page", renderPage);

router.get(/^\/(?:cs|en|sk)(?:\/.*)?$/, renderPage);

export default router;
