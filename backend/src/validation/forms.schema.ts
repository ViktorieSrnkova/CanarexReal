import { z } from "zod";
import { emailSchema, phoneSchema } from "./auth.schema.js";
import { MAX_INT } from "../constants.js";

const positiveId = z.number().int().min(1).max(MAX_INT);

const nonNegativeInt = z.number().int().min(0).max(MAX_INT);

export const contactFormSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    surname: z.string().trim().min(1).max(100),
    email: emailSchema,
    fullPhone: phoneSchema,
    message: z.string().trim().min(1).max(10000),

    gdpr: z.literal(true),
    newsletter: z.boolean().default(false),
    website: z.string().optional(),

    from: positiveId,
    what: z.union([z.literal(1), z.literal(2), z.literal(3)]),

    index: positiveId.optional(),

    priceFrom: nonNegativeInt.nullish(),
    priceTo: nonNegativeInt.nullish(),
    sizeFrom: nonNegativeInt.nullish(),
    sizeTo: nonNegativeInt.nullish(),

    type: z
      .array(positiveId)
      .max(5)
      .refine((ids) => new Set(ids).size === ids.length, {
        message: "Duplicate property types",
      })
      .optional(),
    bedrooms: z.array(nonNegativeInt).optional(),
    bathrooms: z.array(nonNegativeInt).optional(),

    arrivalMode: z.enum(["date", "unknown"]).optional(),

    arrival: z.iso
      .datetime({
        offset: true,
      })
      .nullish(),
  })
  .superRefine((data, ctx) => {
    if (data.what === 2 && data.index === undefined) {
      ctx.addIssue({
        code: "custom",
        path: ["index"],
        message: "Listing index is required",
      });
    }

    if (data.what === 3) {
      if (!data.arrivalMode) {
        ctx.addIssue({
          code: "custom",
          path: ["arrivalMode"],
          message: "Arrival mode is required",
        });
      }

      if (data.arrivalMode === "date" && !data.arrival) {
        ctx.addIssue({
          code: "custom",
          path: ["arrival"],
          message: "Arrival date is required",
        });
      }

      if (
        data.priceFrom != null &&
        data.priceTo != null &&
        data.priceFrom > data.priceTo
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["priceTo"],
          message: "Invalid price range",
        });
      }

      if (
        data.sizeFrom != null &&
        data.sizeTo != null &&
        data.sizeFrom > data.sizeTo
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["sizeTo"],
          message: "Invalid size range",
        });
      }
    }
  });
