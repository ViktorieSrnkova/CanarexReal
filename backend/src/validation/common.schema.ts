import { z } from "zod";
import { MAX_INT } from "../constants.js";

export const idSchema = z.number().int().min(1).max(MAX_INT);

export const favoriteSchema = z.object({
  listing_id: idSchema,
});

export const reviewSchema = z.object({
  revidovano: z.boolean(),
});

export const statusSchema = z.object({
  statusId: z.union([z.literal(1), z.literal(2), z.literal(3)]),
});

export const visibilitySchema = z.object({
  value: z.boolean(),
});

export const orderSchema = z.object({
  listingId: z.number().int().min(1).max(MAX_INT),
  to: z.number().int().min(1).max(MAX_INT),
});
