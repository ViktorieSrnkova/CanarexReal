import type { ResolvedPageMetadata } from "../types/seo";

const API_URL = import.meta.env.VITE_API_URL;

export async function getPageMetadata(
  pathname: string,
  signal?: AbortSignal,
): Promise<ResolvedPageMetadata> {
  const params = new URLSearchParams({
    path: pathname,
  });

  const response = await fetch(`${API_URL}/api/seo?${params.toString()}`, {
    ...(signal ? { signal } : {}),
  });

  if (!response.ok && response.status !== 404) {
    throw new Error(`SEO request failed: ${response.status}`);
  }

  return response.json();
}
