import { z } from "zod";

export const idSchema = z.number().int().min(1).max(2147483647);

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
  listingId: z.number().int().min(1).max(2147483647),
  to: z.number().int().min(1).max(2147483647),
});
