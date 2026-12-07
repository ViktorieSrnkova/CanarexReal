import { z } from "zod";
import { idSchema } from "./common.schema.js";
import {
  ALLOWED_MEDIA_TYPES,
  MAX_IMAGE_SIZE,
  MAX_VIDEO_SIZE,
} from "../constants.js";

const contentTypeSchema = z
  .string()
  .refine((value) => ALLOWED_MEDIA_TYPES.has(value), {
    message: "Unsupported media type",
  });

const sizeSchema = z.number().int().min(1).max(MAX_VIDEO_SIZE);

export const uploadUrlSchema = z
  .object({
    fileName: z.string().trim().min(1).max(255),
    contentType: contentTypeSchema,
    size: sizeSchema,
    resourceType: z.enum(["properties", "news"]),
    resourceKey: idSchema.optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.resourceType === "news" &&
      !data.contentType.startsWith("image/")
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["contentType"],
        message: "Only images are allowed for news",
      });
    }

    const maxSize = data.contentType.startsWith("video/")
      ? MAX_VIDEO_SIZE
      : MAX_IMAGE_SIZE;

    if (data.size > maxSize) {
      ctx.addIssue({
        code: "custom",
        path: ["size"],
        message: "File exceeds maximum size",
      });
    }
  });

export const completeMediaSchema = z
  .object({
    storageKey: z.string().trim().min(1).max(255),
    contentType: contentTypeSchema,
    size: sizeSchema,
    fileName: z.string().trim().min(1).max(255).optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.storageKey.startsWith("news/") &&
      !data.contentType.startsWith("image/")
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["contentType"],
        message: "Only images are allowed for news",
      });
    }

    const maxSize = data.contentType.startsWith("video/")
      ? MAX_VIDEO_SIZE
      : MAX_IMAGE_SIZE;

    if (data.size > maxSize) {
      ctx.addIssue({
        code: "custom",
        path: ["size"],
        message: "File exceeds maximum size",
      });
    }
  });
