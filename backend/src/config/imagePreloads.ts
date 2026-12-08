import type { ResponsiveImagePreload } from "../types/seo.js";

export const HERO_IMAGE_PRELOADS: ResponsiveImagePreload[] = [
  {
    media: "(max-width: 760px)",
    type: "image/webp",
    srcSet: [
      "/pages/hero4-mobile-480.webp 480w",
      "/pages/hero4-mobile-768.webp 768w",
      "/pages/hero4-mobile-1120.webp 1037w",
    ].join(", "),
    sizes: "100vw",
  },
  {
    media: "(width > 760px)",
    type: "image/webp",
    srcSet: [
      "/pages/hero4-480.webp 480w",
      "/pages/hero4-768.webp 768w",
      "/pages/hero4-1120.webp 1120w",
      "/pages/hero4-1672.webp 1600w",
    ].join(", "),
    sizes: "(min-width: 1760px) 1760px, 100vw",
  },
];
export function getListingImagePreload(
  url: string,
): ResponsiveImagePreload | undefined {
  const origin = "https://media.canarexreal.com";

  if (
    !url.startsWith(`${origin}/properties/`) ||
    !/\.(jpe?g|png|webp|avif)$/i.test(url)
  ) {
    return undefined;
  }

  const path = url.slice(origin.length);

  return {
    srcSet: [480, 768, 1120]
      .map(
        (width) =>
          `${origin}/cdn-cgi/image/` +
          `width=${width},quality=80,` +
          `format=auto,fit=scale-down${path} ${width}w`,
      )
      .join(", "),

    sizes: "(max-width: 500px) 100vw, 21rem",
  };
}
export function getGalleryImagePreload(
  url: string,
): ResponsiveImagePreload | undefined {
  const origin = "https://media.canarexreal.com";

  if (
    !url.startsWith(`${origin}/properties/`) ||
    !/\.(jpe?g|png|webp|avif)$/i.test(url)
  ) {
    return undefined;
  }

  const path = url.slice(origin.length);

  return {
    srcSet: [480, 768, 1120, 1600]
      .map(
        (width) =>
          `${origin}/cdn-cgi/image/` +
          `width=${width},quality=80,` +
          `format=auto,fit=scale-down${path} ${width}w`,
      )
      .join(", "),

    sizes: "(max-width: 780px) 100vw, 800px",
  };
}
