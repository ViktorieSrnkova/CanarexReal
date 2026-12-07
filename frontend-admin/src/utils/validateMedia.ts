export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

export const ALLOWED_VIDEO_TYPES = [
  "video/mp4",
  "video/webm",
  "video/quicktime",
];

export const IMAGE_ACCEPT = ALLOWED_IMAGE_TYPES.join(",");

export const MEDIA_ACCEPT = [
  ...ALLOWED_IMAGE_TYPES,
  ...ALLOWED_VIDEO_TYPES,
].join(",");

export const MAX_IMAGE_SIZE = 50 * 1024 * 1024;
export const MAX_VIDEO_SIZE = 500 * 1024 * 1024;

export function validateMedia(file: File, imagesOnly = false): string | null {
  const isImage = ALLOWED_IMAGE_TYPES.includes(file.type);
  const isVideo = ALLOWED_VIDEO_TYPES.includes(file.type);

  if (
    /\.(heic|heif)$/i.test(file.name) ||
    ["image/heic", "image/heif"].includes(file.type)
  ) {
    return (
      `Soubor "${file.name}" je ve formátu HEIC nebo HEIF. ` +
      "Převeďte jej prosím na JPG nebo PNG."
    );
  }

  if (imagesOnly && !isImage) {
    return (
      `Soubor "${file.name}" má nepodporovaný formát. ` +
      "Povolené formáty jsou JPG, PNG, WebP a GIF."
    );
  }

  if (!isImage && !isVideo) {
    return (
      `Soubor "${file.name}" má nepodporovaný formát. ` +
      "Povolené formáty jsou JPG, PNG, WebP, GIF, MP4, WebM a MOV."
    );
  }

  if (file.size <= 0) {
    return `Soubor "${file.name}" je prázdný.`;
  }

  if (isImage && file.size > MAX_IMAGE_SIZE) {
    return (
      `Obrázek "${file.name}" je příliš velký. ` +
      "Maximální velikost je 50 MB."
    );
  }

  if (isVideo && file.size > MAX_VIDEO_SIZE) {
    return (
      `Video "${file.name}" je příliš velké. ` + "Maximální velikost je 500 MB."
    );
  }

  return null;
}
