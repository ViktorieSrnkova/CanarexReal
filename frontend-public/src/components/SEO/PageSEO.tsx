/* 
import { usePageMetadata } from "../../hooks/seo/usePageMetadata";

const BASE_URL = "https://canarexreal.com";
const SITE_NAME = "CanarexReal";

const OG_LOCALES = {
  cs: "cs_CZ",
  en: "en_GB",
  sk: "sk_SK",
} as const;

export default function PageSEO() {
  const metadata = usePageMetadata();

  if (!metadata) {
    return (
      <Helmet defer={false}>
        <title>{SITE_NAME}</title>
      </Helmet>
    );
  }
  const czechAlternate = metadata.alternates?.find(
    (alternate) => alternate.lang === "cs",
  );

  return (
    <Helmet defer={false}>
      <html lang={metadata.lang} />

      <title>{metadata.title}</title>

      {metadata.description && (
        <meta name="description" content={metadata.description} />
      )}

      {metadata.noindex && <meta name="robots" content="noindex, follow" />}

      {!metadata.noindex && metadata.canonical && (
        <link rel="canonical" href={metadata.canonical} />
      )}

      {!metadata.noindex &&
        metadata.alternates?.map((alternate) => (
          <link
            key={alternate.lang}
            rel="alternate"
            hrefLang={alternate.lang}
            href={new URL(alternate.path, BASE_URL).href}
          />
        ))}

      {!metadata.noindex && czechAlternate && (
        <link
          rel="alternate"
          hrefLang="x-default"
          href={new URL(czechAlternate.path, BASE_URL).href}
        />
      )}

      {!metadata.noindex && (
        <meta property="og:title" content={metadata.title} />
      )}

      {!metadata.noindex && (
        <meta property="og:site_name" content={SITE_NAME} />
      )}

      {!metadata.noindex && (
        <meta property="og:type" content={metadata.ogType ?? "website"} />
      )}

      {!metadata.noindex && (
        <meta property="og:locale" content={OG_LOCALES[metadata.lang]} />
      )}

      {!metadata.noindex && metadata.description && (
        <meta property="og:description" content={metadata.description} />
      )}

      {!metadata.noindex && metadata.canonical && (
        <meta property="og:url" content={metadata.canonical} />
      )}

      {!metadata.noindex && metadata.ogImage && (
        <meta property="og:image" content={metadata.ogImage} />
      )}

      {!metadata.noindex && metadata.ogImage && metadata.ogImageAlt && (
        <meta property="og:image:alt" content={metadata.ogImageAlt} />
      )}

      {!metadata.noindex && (
        <meta
          name="twitter:card"
          content={metadata.ogImage ? "summary_large_image" : "summary"}
        />
      )}
      {!metadata.noindex && metadata.jsonLd && (
        <script id="page-json-ld" type="application/ld+json">
          {JSON.stringify(metadata.jsonLd)
            .replace(/</g, "\\u003c")
            .replace(/>/g, "\\u003e")
            .replace(/&/g, "\\u0026")}
        </script>
      )}
    </Helmet>
  );
}
 */

import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

import { usePageMetadata } from "../../hooks/seo/usePageMetadata";

import {
  applyPageMetadata,
  applyFallbackMetadata,
} from "../../utils/seo/applyPageMetadata";

export default function PageSEO() {
  const { pathname } = useLocation();

  const { metadata, loading, error } = usePageMetadata();

  useLayoutEffect(() => {
    if (loading) return;

    if (metadata) {
      applyPageMetadata(metadata);
      return;
    }

    if (error) {
      const lang = pathname.match(/^\/(cs|en|sk)(?:\/|$)/)?.[1] ?? "cs";

      applyFallbackMetadata(lang);
    }
  }, [metadata, loading, error, pathname]);

  return null;
}
