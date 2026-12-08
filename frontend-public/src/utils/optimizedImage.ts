const MEDIA_ORIGIN = "https://media.canarexreal.com";

export function canOptimizeImage(url: string): boolean {
  return (
    url.startsWith(`${MEDIA_ORIGIN}/properties/`) &&
    /\.(jpe?g|png|webp|avif)$/i.test(url)
  );
}

export function optimizedImage(
  url: string,
  width: number,
  quality = 80,
): string {
  if (!canOptimizeImage(url)) {
    return url;
  }

  const path = url.slice(MEDIA_ORIGIN.length);

  return (
    `${MEDIA_ORIGIN}/cdn-cgi/image/` +
    `width=${width},quality=${quality},` +
    `format=auto,fit=scale-down${path}`
  );
}

export function getCardImageProps(url: string) {
  if (!canOptimizeImage(url)) {
    return { src: url };
  }

  return {
    src: optimizedImage(url, 768),
    srcSet: [480, 768, 1120]
      .map((width) => `${optimizedImage(url, width)} ${width}w`)
      .join(", "),
    sizes: "(max-width: 500px) 100vw, 21rem",
  };
}
export function getGalleryThumbProps(url: string) {
  if (!canOptimizeImage(url)) {
    return { src: url };
  }

  return {
    src: optimizedImage(url, 320, 75),
    srcSet: [160, 320, 480]
      .map((width) => `${optimizedImage(url, width, 75)} ${width}w`)
      .join(", "),
    sizes: "(max-width: 780px) 120px, (max-width: 1100px) 148px, 240px",
  };
}

export function getGalleryMainProps(url: string) {
  if (!canOptimizeImage(url)) {
    return { src: url };
  }

  return {
    src: optimizedImage(url, 1120),
    srcSet: [480, 768, 1120, 1600]
      .map((width) => `${optimizedImage(url, width)} ${width}w`)
      .join(", "),
    sizes: "(max-width: 780px) 100vw, 800px",
  };
}
