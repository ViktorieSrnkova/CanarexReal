interface MediaReference {
  id: number;
  klic_uloziste: string | null;
}

export function buildR2PublicUrl(storageKey: string): string {
  const publicUrl = process.env.R2_PUBLIC_URL;

  if (!publicUrl) {
    throw new Error("R2_PUBLIC_URL is not configured");
  }

  return `${publicUrl.replace(/\/+$/, "")}/${storageKey}`;
}

export function getPublicMediaUrl(media: MediaReference): string {
  if (media.klic_uloziste) {
    return buildR2PublicUrl(media.klic_uloziste);
  }

  const apiBaseUrl =
    process.env.PUBLIC_API_URL || "https://api.canarexreal.com";

  return `${apiBaseUrl.replace(/\/+$/, "")}/api/files/images/${media.id}`;
}

export function mapPublicMedia<T extends MediaReference>(media: T) {
  const { klic_uloziste, ...rest } = media;

  return {
    ...rest,
    url: getPublicMediaUrl(media),
  };
}

export function mapListingMedia<T extends { obrazky: MediaReference[] }>(
  listing: T,
) {
  return {
    ...listing,
    obrazky: listing.obrazky.map(mapPublicMedia),
  };
}
