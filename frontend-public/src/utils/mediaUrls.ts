type MediaReference = {
  id: number;
  url?: string | null | undefined;
};

const API_URL = import.meta.env.VITE_API_URL;

export function getMediaUrl(media: MediaReference): string {
  return media.url || `${API_URL}/api/files/images/${media.id}`;
}

export function resolveContentMediaUrl(src: unknown): string | undefined {
  if (typeof src !== "string" || !src.trim()) {
    return undefined;
  }

  try {
    const url = new URL(src, API_URL);

    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return undefined;
    }

    return url.href;
  } catch {
    return undefined;
  }
}
