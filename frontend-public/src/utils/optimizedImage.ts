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
