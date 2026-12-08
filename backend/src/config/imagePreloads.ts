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
