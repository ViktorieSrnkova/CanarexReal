import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

import { getPageMetadata } from "../../api/seo";
import type { PageMetadata } from "../../types/seo";

interface MetadataState {
  pathname: string;
  metadata: PageMetadata;
}

function readInitialMetadata(): MetadataState | null {
  const element = document.getElementById("initial-page-metadata");

  if (!element?.textContent) {
    return null;
  }

  try {
    const metadata = JSON.parse(element.textContent) as PageMetadata;

    return {
      pathname: window.location.pathname,
      metadata,
    };
  } catch (error) {
    console.error("Invalid initial page metadata:", error);

    return null;
  }
}

const initialMetadata = readInitialMetadata();

export function usePageMetadata() {
  const { pathname } = useLocation();

  const [state, setState] = useState<MetadataState | null>(initialMetadata);

  useEffect(() => {
    if (state?.pathname === pathname) {
      return;
    }

    const controller = new AbortController();

    getPageMetadata(pathname, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setState({
            pathname,
            metadata: result.metadata,
          });
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          console.error("Failed to load page metadata:", error);
        }
      });

    return () => controller.abort();
  }, [pathname, state?.pathname]);

  return state?.pathname === pathname ? state.metadata : null;
}
