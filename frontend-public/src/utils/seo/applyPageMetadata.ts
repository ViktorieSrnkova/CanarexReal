import type { PageMetadata } from "../../types/seo";

const SITE_NAME = "CanarexReal";
const SITE_URL = "https://canarexreal.com";

const OG_LOCALES = {
  cs: "cs_CZ",
  en: "en_GB",
  sk: "sk_SK",
} as const;

/**
 * Reuse an existing head element or create a new one.
 * Remove duplicate elements if present.
 */
function upsertHeadElement<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  selector: string,
  enabled: boolean,
): HTMLElementTagNameMap[K] | null {
  const elements = Array.from(
    document.head.querySelectorAll<HTMLElementTagNameMap[K]>(selector),
  );

  if (!enabled) {
    elements.forEach((element) => element.remove());
    return null;
  }

  const element = elements[0] ?? document.createElement(tag);

  elements.slice(1).forEach((duplicate) => {
    duplicate.remove();
  });

  return element;
}

function appendIfNeeded(element: HTMLElement) {
  if (!element.isConnected) {
    document.head.appendChild(element);
  }
}

/**
 * Synchronize the document title.
 */
function setTitle(title: string) {
  const element = upsertHeadElement("title", "title", true);

  if (!element) return;

  element.textContent = title;

  appendIfNeeded(element);
}

/**
 * Synchronize a named or property-based meta tag.
 */
function setMeta(
  attribute: "name" | "property",
  key: string,
  content?: string | null,
) {
  const element = upsertHeadElement(
    "meta",
    `meta[${attribute}="${CSS.escape(key)}"]`,
    Boolean(content),
  );

  if (!element || !content) return;

  element.setAttribute(attribute, key);
  element.content = content;

  appendIfNeeded(element);
}

/**
 * Synchronize the canonical URL.
 */
function setCanonical(url?: string | null) {
  const element = upsertHeadElement(
    "link",
    'link[rel="canonical"]',
    Boolean(url),
  );

  if (!element || !url) return;

  element.rel = "canonical";
  element.href = url;

  appendIfNeeded(element);
}

/**
 * Synchronize language alternates.
 */
function setAlternates(alternates: PageMetadata["alternates"]) {
  const desired = new Map<string, string>();

  for (const alternate of alternates ?? []) {
    desired.set(alternate.lang, new URL(alternate.path, SITE_URL).href);
  }

  const defaultUrl = desired.get("cs") ?? desired.values().next().value;

  if (defaultUrl) {
    desired.set("x-default", defaultUrl);
  }

  const existing = document.head.querySelectorAll<HTMLLinkElement>(
    'link[rel="alternate"][hreflang]',
  );

  const processed = new Set<string>();

  existing.forEach((element) => {
    const lang = element.hreflang;
    const href = desired.get(lang);

    if (!href || processed.has(lang)) {
      element.remove();
      return;
    }

    element.href = href;
    processed.add(lang);
  });

  for (const [lang, href] of desired) {
    if (processed.has(lang)) continue;

    const element = document.createElement("link");

    element.rel = "alternate";
    element.hreflang = lang;
    element.href = href;

    document.head.appendChild(element);
  }
}

/**
 * Synchronize page-specific structured data.
 */
function setJsonLd(data?: PageMetadata["jsonLd"]) {
  const element = upsertHeadElement(
    "script",
    'script[id="page-json-ld"]',
    data != null,
  );

  if (!element || data == null) return;

  element.id = "page-json-ld";
  element.type = "application/ld+json";
  element.textContent = JSON.stringify(data);

  appendIfNeeded(element);
}

/**
 * Synchronize all page-specific SEO metadata.
 */
export function applyPageMetadata(metadata: PageMetadata) {
  document.documentElement.lang = metadata.lang;

  setTitle(metadata.title);

  setMeta("name", "description", metadata.description);
  setMeta("name", "robots", metadata.noindex ? "noindex, nofollow" : undefined);

  setCanonical(metadata.canonical);
  setAlternates(metadata.alternates);

  const hasOpenGraph = Boolean(metadata.ogType);

  setMeta("property", "og:title", hasOpenGraph ? metadata.title : undefined);

  setMeta("property", "og:site_name", hasOpenGraph ? SITE_NAME : undefined);

  setMeta("property", "og:type", metadata.ogType);

  setMeta(
    "property",
    "og:locale",
    hasOpenGraph ? OG_LOCALES[metadata.lang] : undefined,
  );

  setMeta(
    "property",
    "og:description",
    hasOpenGraph ? metadata.description : undefined,
  );

  setMeta("property", "og:url", hasOpenGraph ? metadata.canonical : undefined);

  setMeta("property", "og:image", hasOpenGraph ? metadata.ogImage : undefined);

  setMeta(
    "property",
    "og:image:alt",
    hasOpenGraph ? metadata.ogImageAlt : undefined,
  );

  setMeta(
    "name",
    "twitter:card",
    hasOpenGraph
      ? metadata.ogImage
        ? "summary_large_image"
        : "summary"
      : undefined,
  );

  setJsonLd(metadata.jsonLd);
}

/**
 * Clear stale metadata if the metadata API fails.
 */
export function applyFallbackMetadata(lang: string) {
  document.documentElement.lang = lang;

  setTitle(SITE_NAME);

  setMeta("name", "description");
  setMeta("name", "robots", "noindex");

  setCanonical();
  setAlternates([]);
  setJsonLd();

  const ogProperties = [
    "og:title",
    "og:site_name",
    "og:type",
    "og:locale",
    "og:description",
    "og:url",
    "og:image",
    "og:image:alt",
  ];

  ogProperties.forEach((property) => {
    setMeta("property", property);
  });

  setMeta("name", "twitter:card");
}
