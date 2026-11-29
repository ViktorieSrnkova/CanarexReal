import { SitemapStream, SitemapIndexStream, streamToPromise } from "sitemap";

import { Readable } from "node:stream";

import { BASE_URL } from "../../config/pageRoutes.js";

import type { IndexableUrl } from "../../types/seo.js";

import {
  getIndexablePageUrls,
  getPublishedListingUrls,
  getPublishedNewsUrls,
} from "./publishedContent.service.js";

export async function generateSitemap(urls: IndexableUrl[]): Promise<string> {
  const entries = urls.map((item) => ({
    url: item.path,

    ...(item.lastmod ? { lastmod: item.lastmod } : {}),

    links: item.alternates.map((alternate) => ({
      lang: alternate.lang,
      url: new URL(alternate.path, BASE_URL).href,
    })),
  }));

  const stream = new SitemapStream({
    hostname: BASE_URL,
  });

  const xml = await streamToPromise(Readable.from(entries).pipe(stream));

  return xml.toString("utf8");
}

export async function generatePagesSitemap() {
  return generateSitemap(getIndexablePageUrls());
}

export async function generatePropertiesSitemap() {
  return generateSitemap(await getPublishedListingUrls());
}

export async function generateNewsSitemap() {
  return generateSitemap(await getPublishedNewsUrls());
}

export async function generateSitemapIndex() {
  const sitemapUrls = [
    "/sitemap-pages.xml",
    "/sitemap-properties.xml",
    "/sitemap-news.xml",
  ].map((path) => ({
    url: new URL(path, BASE_URL).href,
  }));

  const stream = new SitemapIndexStream();

  const xml = await streamToPromise(Readable.from(sitemapUrls).pipe(stream));

  return xml.toString("utf8");
}
