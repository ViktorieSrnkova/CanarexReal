import { z } from "zod";
import { MAX_INT } from "../constants.js";

const numberFilter = z
  .string()
  .trim()
  .regex(/^\d+$/)
  .transform(Number)
  .pipe(z.number().int().min(0).max(MAX_INT));

const positiveNumberFilter = numberFilter.pipe(z.number().min(1));

const numberListFilter = (min: number) =>
  z
    .union([z.string(), z.array(z.string())])
    .transform((value) =>
      (Array.isArray(value) ? value : [value])
        .flatMap((item) => item.split(","))
        .map((item) => item.trim()),
    )
    .pipe(
      z
        .array(
          z
            .string()
            .regex(/^\d+$/)
            .transform(Number)
            .pipe(z.number().int().min(min).max(MAX_INT)),
        )
        .min(1)
        .max(100),
    );

const baseFiltersSchema = z.object({
  priceFrom: numberFilter.optional(),
  priceTo: numberFilter.optional(),
  sizeFrom: numberFilter.optional(),
  sizeTo: numberFilter.optional(),
});

export const publicListingFiltersSchema = baseFiltersSchema
  .extend({
    type: numberListFilter(1).optional(),
    "type[]": numberListFilter(1).optional(),

    bedrooms: numberListFilter(0).optional(),
    "bedrooms[]": numberListFilter(0).optional(),

    bathrooms: numberListFilter(0).optional(),
    "bathrooms[]": numberListFilter(0).optional(),

    hideSold: z.enum(["true", "false"]).optional(),

    sort: z.preprocess(
      (value) => (value === "" || value == null ? undefined : value),
      z
        .enum(["default", "price_asc", "price_desc", "newest"])
        .default("default"),
    ),
  })
  .superRefine((data, ctx) => {
    if (
      data.priceFrom !== undefined &&
      data.priceTo !== undefined &&
      data.priceFrom > data.priceTo
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["priceTo"],
        message: "Invalid price range",
      });
    }

    if (
      data.sizeFrom !== undefined &&
      data.sizeTo !== undefined &&
      data.sizeFrom > data.sizeTo
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["sizeTo"],
        message: "Invalid size range",
      });
    }
  });

export const adminListingFiltersSchema = baseFiltersSchema
  .extend({
    query: z.string().trim().max(200).optional(),
    index: positiveNumberFilter.optional(),

    statusIds: numberListFilter(1)
      .refine((ids) => ids.every((id) => [1, 2, 3].includes(id)))
      .optional(),

    typeCodes: z
      .string()
      .transform((value) => value.split(",").map((v) => v.trim()))
      .pipe(z.array(z.enum(["apartman", "dum", "vila", "garsonka", "pozemek"])))
      .optional(),

    price: numberFilter.optional(),

    location: z.string().trim().max(100).optional(),
    komplex: z.string().trim().max(255).optional(),
    bedrooms: numberFilter.optional(),
    bedroomsFrom: numberFilter.optional(),
    bedroomsTo: numberFilter.optional(),

    bathrooms: numberFilter.optional(),
    bathroomsFrom: numberFilter.optional(),
    bathroomsTo: numberFilter.optional(),

    pictogramIds: numberListFilter(1).optional(),

    sortField: z.enum(["index", "price", "size", "location"]).optional(),

    sortOrder: z.enum(["ascend", "descend"]).optional(),
  })
  .superRefine((data, ctx) => {
    const ranges = [
      ["priceFrom", "priceTo"],
      ["sizeFrom", "sizeTo"],
      ["bedroomsFrom", "bedroomsTo"],
      ["bathroomsFrom", "bathroomsTo"],
    ] as const;

    for (const [fromKey, toKey] of ranges) {
      const from = data[fromKey];
      const to = data[toKey];

      if (from !== undefined && to !== undefined && from > to) {
        ctx.addIssue({
          code: "custom",
          path: [toKey],
          message: "Invalid filter range",
        });
      }
    }
  });
