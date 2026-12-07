import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "crypto";
import { r2 } from "../../lib/r2.js";
import type {
  CreateUploadUrlParams,
  CreateUploadUrlResult,
  MediaResourceType,
} from "../../types/media.types.js";
import {
  ALLOWED_MEDIA_TYPES,
  MAX_IMAGE_SIZE,
  MAX_VIDEO_SIZE,
  MEDIA_EXTENSIONS,
} from "../../constants.js";

const bucketName = process.env.R2_BUCKET_NAME;

if (!bucketName) {
  throw new Error("R2_BUCKET_NAME is not configured");
}
const ALLOWED_RESOURCE_TYPES = new Set<MediaResourceType>([
  "properties",
  "news",
]);

export async function createUploadUrl(
  params: CreateUploadUrlParams,
): Promise<CreateUploadUrlResult> {
  const { fileName, contentType, size, resourceType, resourceKey } = params;

  if (!ALLOWED_RESOURCE_TYPES.has(resourceType)) {
    throw new Error(`Unsupported resource type: ${resourceType}`);
  }
  if (!ALLOWED_MEDIA_TYPES.has(contentType)) {
    throw new Error(`Unsupported media type: ${contentType}`);
  }
  if (!Number.isSafeInteger(size) || size <= 0) {
    throw new Error("Invalid file size");
  }

  if (typeof fileName !== "string" || !fileName.trim()) {
    throw new Error("Invalid file name");
  }

  if (resourceType === "news" && !contentType.startsWith("image/")) {
    throw new Error("Only images are allowed for news");
  }
  const maxSize = contentType.startsWith("video/")
    ? MAX_VIDEO_SIZE
    : MAX_IMAGE_SIZE;

  if (size > maxSize) {
    throw new Error(
      contentType.startsWith("video/")
        ? "Video is too large"
        : "Image is too large",
    );
  }

  const extension = MEDIA_EXTENSIONS[contentType];
  if (
    resourceKey !== undefined &&
    (!Number.isSafeInteger(resourceKey) || resourceKey <= 0)
  ) {
    throw new Error("Invalid resource key");
  }
  const storageKey =
    resourceKey !== undefined
      ? `${resourceType}/${resourceKey}/${randomUUID()}${extension}`
      : `${resourceType}/${randomUUID()}${extension}`;

  const command = new PutObjectCommand({
    Bucket: bucketName,
    Key: storageKey,
    ContentType: contentType,
  });

  const uploadUrl = await getSignedUrl(r2, command, {
    expiresIn: 15 * 60,
  });

  return {
    uploadUrl,
    storageKey,
  };
}
