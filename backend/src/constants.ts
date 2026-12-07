export const CZECH_LANG_ID = 2;
export const PAGE_LIMIT = 12;

export const ALLOWED_MEDIA_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "video/mp4",
  "video/webm",
  "video/quicktime",
]);

export const MAX_IMAGE_SIZE = 50 * 1024 * 1024;
export const MAX_VIDEO_SIZE = 500 * 1024 * 1024;

export const MEDIA_EXTENSIONS: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov",
};

export const INFO_FOR_LISTING_TYPE = 2;
export const SPAIN_ID = 1;
export const FOR_SALE_STATUS_ID = 1;
export const SOLD_STATUS_ID = 2;
export const LOWER_PRICE_BOUND_MULTIPLIER = 0.8;
export const HIGH_PRICE_BOUND_MULTIPLIER = 1.2;
export const SIMILAR_LISTINGS_LIMIT = 5;

export const BCRYPT_SALT_ROUNDS = 10;
export const PATH_NAME_LIMIT = 2048;
export const MAX_INT = 2147483647;
