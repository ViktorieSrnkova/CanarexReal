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
