import { Router } from "express";
import type { RequestHandler } from "express";

import {
  generateSitemapIndex,
  generatePagesSitemap,
  generatePropertiesSitemap,
  generateNewsSitemap,
} from "../../services/SEO/sitemap.service.js";

const router = Router();

function sitemapHandler(generator: () => Promise<string>): RequestHandler {
  return async (_req, res) => {
    try {
      const xml = await generator();

      res.setHeader("Content-Type", "application/xml; charset=utf-8");

      res.setHeader("Cache-Control", "no-cache");

      return res.status(200).send(xml);
    } catch (err) {
      console.error("Sitemap generation failed:", err);

      return res.status(500).send("Sitemap generation failed");
    }
  };
}

router.get("/sitemap.xml", sitemapHandler(generateSitemapIndex));

router.get("/sitemap-pages.xml", sitemapHandler(generatePagesSitemap));

router.get(
  "/sitemap-properties.xml",
  sitemapHandler(generatePropertiesSitemap),
);

router.get("/sitemap-news.xml", sitemapHandler(generateNewsSitemap));

export default router;
