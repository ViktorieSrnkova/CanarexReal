import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

import { getPageMetadata } from "../../api/seo";
import type { PageMetadata } from "../../types/seo";

type MetadataState =
  | {
      pathname: string;
      status: "success";
      metadata: PageMetadata;
    }
  | {
      pathname: string;
      status: "error";
      metadata: null;
    };

function readInitialMetadata(): MetadataState | null {
  const element = document.getElementById("initial-page-metadata");

  if (!element?.textContent) {
    return null;
  }

  try {
    const metadata = JSON.parse(element.textContent) as PageMetadata;

    return {
      pathname: window.location.pathname,
      status: "success",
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
        if (controller.signal.aborted) return;

        setState({
          pathname,
          status: "success",
          metadata: result.metadata,
        });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;

        console.error("Failed to load page metadata:", error);

        setState({
          pathname,
          status: "error",
          metadata: null,
        });
      });

    return () => controller.abort();
  }, [pathname, state?.pathname]);

  const isCurrentPage = state?.pathname === pathname;

  return {
    metadata: isCurrentPage ? state.metadata : null,

    loading: !isCurrentPage,

    error: isCurrentPage && state.status === "error",
  };
}
