import { readFile } from "node:fs/promises";

import { SEO_CONFIG } from "../../config/seo.js";
import { BASE_URL } from "../../config/pageRoutes.js";
import type { PageMetadata } from "../../types/seo.js";
import path from "node:path";

const SEO_PLACEHOLDER =
  /<meta\s+name="seo-placeholder"\s+content="true"\s*\/?>/i;

const OG_LOCALES = {
  cs: "cs_CZ",
  en: "en_GB",
  sk: "sk_SK",
} as const;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
function serializeJson(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}
function meta(
  attribute: "name" | "property",
  key: string,
  value: string,
): string {
  return `<meta ${attribute}="${escapeHtml(key)}" content="${escapeHtml(value)}"  />`;
}
type ManifestChunk = {
  file: string;
  imports?: string[];
  css?: string[];
};

type ViteManifest = Record<string, ManifestChunk>;

async function buildContactPreloads(manifestPath: string): Promise<string> {
  try {
    const manifest: ViteManifest = JSON.parse(
      await readFile(manifestPath, "utf8"),
    );

    const visited = new Set<string>();
    const existing = new Set<string>();
    const scripts = new Set<string>();
    const styles = new Set<string>();

    function collectExisting(key: string) {
      if (existing.has(key)) return;
      existing.add(key);

      const chunk = manifest[key];
      if (!chunk) return;

      for (const dependency of chunk.imports ?? []) {
        collectExisting(dependency);
      }
    }

    collectExisting("index.html");

    function collect(key: string) {
      if (visited.has(key) || existing.has(key)) return;
      visited.add(key);

      const chunk = manifest[key];
      if (!chunk) return;

      if (chunk.file.endsWith(".js")) {
        scripts.add(chunk.file);
      }

      for (const css of chunk.css ?? []) {
        styles.add(css);
      }

      for (const dependency of chunk.imports ?? []) {
        collect(dependency);
      }
    }

    collect("src/pages/Contact.tsx");

    return [
      ...Array.from(
        scripts,
        (file) =>
          `<link rel="modulepreload" crossorigin href="/${escapeHtml(file)}" />`,
      ),
      ...Array.from(
        styles,
        (file) =>
          `<link rel="preload" as="style" href="/${escapeHtml(file)}" />`,
      ),
    ].join("\n");
  } catch (error) {
    console.error("Contact preload failed:", error);
    return "";
  }
}

function buildHead(metadata: PageMetadata): string {
  const tags: string[] = [];

  tags.push(`<title  >${escapeHtml(metadata.title)}</title>`);

  for (const origin of metadata.preconnectOrigins ?? []) {
    const crossorigin =
      origin === "https://api.canarexreal.com"
        ? ' crossorigin="use-credentials"'
        : "";

    tags.push(
      `<link rel="preconnect" href="${escapeHtml(origin)}"${crossorigin} />`,
    );
  }
  if (metadata.preloadImage) {
    tags.push(
      `<link rel="preload" as="image" href="${escapeHtml(metadata.preloadImage)}" fetchpriority="high" />`,
    );
  }
  for (const image of metadata.preloadImages ?? []) {
    const attributes = [
      'rel="preload"',
      'as="image"',
      'fetchpriority="high"',
      `imagesrcset="${escapeHtml(image.srcSet)}"`,
      `imagesizes="${escapeHtml(image.sizes)}"`,
    ];

    if (image.media) {
      attributes.push(`media="${escapeHtml(image.media)}"`);
    }

    if (image.type) {
      attributes.push(`type="${escapeHtml(image.type)}"`);
    }

    tags.push(`<link ${attributes.join(" ")} />`);
  }
  if (metadata.description) {
    tags.push(meta("name", "description", metadata.description));
  }

  if (metadata.noindex) {
    tags.push(meta("name", "robots", "noindex, follow"));
  }

  if (!metadata.noindex && metadata.canonical) {
    tags.push(
      `<link rel="canonical" href="${escapeHtml(metadata.canonical)}"   />`,
    );
  }

  if (!metadata.noindex) {
    for (const alternate of metadata.alternates ?? []) {
      const url = new URL(alternate.path, BASE_URL).href;

      tags.push(
        `<link rel="alternate" hreflang="${escapeHtml(alternate.lang)}" href="${escapeHtml(url)}"   />`,
      );
    }

    const czechAlternate = metadata.alternates?.find(
      (alternate) => alternate.lang === "cs",
    );

    if (czechAlternate) {
      const url = new URL(czechAlternate.path, BASE_URL).href;

      tags.push(
        `<link rel="alternate" hreflang="x-default" href="${escapeHtml(url)}"   />`,
      );
    }

    tags.push(
      meta("property", "og:title", metadata.title),
      meta("property", "og:site_name", SEO_CONFIG.siteName),
      meta("property", "og:type", metadata.ogType ?? "website"),
      meta("property", "og:locale", OG_LOCALES[metadata.lang]),
    );

    if (metadata.description) {
      tags.push(meta("property", "og:description", metadata.description));
    }

    if (metadata.canonical) {
      tags.push(meta("property", "og:url", metadata.canonical));
    }

    if (metadata.ogImage) {
      tags.push(meta("property", "og:image", metadata.ogImage));

      if (metadata.ogImageAlt) {
        tags.push(meta("property", "og:image:alt", metadata.ogImageAlt));
      }
    }

    tags.push(
      meta(
        "name",
        "twitter:card",
        metadata.ogImage ? "summary_large_image" : "summary",
      ),
    );
  }
  if (!metadata.noindex && metadata.jsonLd) {
    tags.push(
      `<script id="page-json-ld" type="application/ld+json"  >${serializeJson(metadata.jsonLd)}</script>`,
    );
  }
  tags.push(
    `<script id="initial-page-metadata" type="application/json">${serializeJson(metadata)}</script>`,
  );

  return tags.join("\n    ");
}

export async function renderHtml(metadata: PageMetadata): Promise<string> {
  const template = await readFile(SEO_CONFIG.frontendIndexPath, "utf8");

  if (!SEO_PLACEHOLDER.test(template)) {
    throw new Error("SEO placeholder missing in index.html");
  }
  const isContact =
    metadata.canonical != null &&
    /^\/(?:cs|en|sk)\/contact\/?$/.test(
      new URL(metadata.canonical, BASE_URL).pathname,
    );

  const contactPreloads = isContact
    ? await buildContactPreloads(
        path.join(
          path.dirname(SEO_CONFIG.frontendIndexPath),
          ".vite",
          "manifest.json",
        ),
      )
    : "";
  return template
    .replace(/<title\b[^>]*>[\s\S]*?<\/title>/i, "")
    .replace(
      /(<html\b[^>]*\blang=")[^"]*(")/i,
      (_match, start, end) => `${start}${metadata.lang}${end}`,
    )
    .replace(
      SEO_PLACEHOLDER,
      () => `${buildHead(metadata)}\n${contactPreloads}`,
    );
}
