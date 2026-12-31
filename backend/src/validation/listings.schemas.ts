import { z } from "zod";
import { editorContentSchema, hasEditorContent } from "./editor.schema.js";
import { MAX_INT } from "../constants.js";
const idSchema = z.number().int().min(1).max(MAX_INT);

const nonNegativeInt = z.number().int().min(0).max(MAX_INT);

const translationSchema = z
  .object({
    title: z.string().trim().default(""),
    description: editorContentSchema.optional(),
    details: editorContentSchema.optional(),
  })
  .superRefine((translation, ctx) => {
    const filled = {
      title: translation.title.length > 0,
      description: hasEditorContent(translation.description),
      details: hasEditorContent(translation.details),
    };

    const fields = Object.entries(filled) as [keyof typeof filled, boolean][];

    const anyFilled = fields.some(([, isFilled]) => isFilled);

    if (!anyFilled) return;

    for (const [field, isFilled] of fields) {
      if (!isFilled) {
        ctx.addIssue({
          code: "custom",
          path: [field],
          message: "Toto pole musí být vyplněné.",
        });
      }
    }
  });

const translationsSchema = z.object({
  cs: translationSchema.optional(),
  en: translationSchema.optional(),
  sk: translationSchema.optional(),
});

const coordinateSchema = z
  .union([z.number(), z.string().trim().min(1).transform(Number)])
  .pipe(z.number().finite());

const addressSchema = z.object({
  value: z
    .union([
      z.number(),
      z
        .string()
        .trim()
        .regex(/^[1-9]\d*$/)
        .transform(Number),
    ])
    .pipe(idSchema),
  label: z.string().trim().min(1).max(255),
  lat: coordinateSchema.pipe(z.number().min(-90).max(90)),
  lon: coordinateSchema.pipe(z.number().min(-180).max(180)),
});

const mediaSchema = z.object({
  id: idSchema,
  order: nonNegativeInt,
  mimeType: z.string().min(1),
});

const listingBaseSchema = z.object({
  index: idSchema.max(999999999),
  price: nonNegativeInt.max(999999999),
  bedrooms: nonNegativeInt.max(99),
  bathrooms: nonNegativeInt.max(99),
  size: nonNegativeInt.max(999999999),

  location: z.string().trim().min(1).max(21),

  propertyType: z.enum(["apartman", "dum", "vila", "garsonka", "pozemek"]),

  oblast_prodeje: z.string().trim().min(1),
  komplex: z.string().trim().max(255).nullish(),

  attributes: z.record(z.string().regex(/^[1-9]\d*$/), z.boolean()),

  translations: translationsSchema,
  address: addressSchema,
});

export const createListingSchema = listingBaseSchema.extend({
  showOnHomepage: z.boolean(),

  media: z
    .array(mediaSchema)
    .min(1)
    .max(50)
    .refine(
      (items) => new Set(items.map((item) => item.id)).size === items.length,
      { message: "Duplicate media IDs" },
    )
    .refine((items) => items.every((item, index) => item.order === index), {
      message: "Invalid media order",
    }),
});

export const editListingSchema = listingBaseSchema;

const galleryAltSchema = z.object({
  lang: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  text: z.string().trim(),
});

const galleryImageSchema = z.object({
  id: idSchema,
  order: nonNegativeInt,
  alts: z
    .array(galleryAltSchema)
    .max(3)
    .refine(
      (alts) => new Set(alts.map((alt) => alt.lang)).size === alts.length,
      { message: "Duplicate languages" },
    ),
});

export const gallerySchema = z
  .object({
    listingId: idSchema,

    existingImages: z.array(galleryImageSchema),
    newImages: z.array(galleryImageSchema),
    removedImageIds: z.array(idSchema),
  })
  .superRefine((data, ctx) => {
    const images = [...data.existingImages, ...data.newImages];

    const ids = images.map((image) => image.id);
    const orders = images.map((image) => image.order);

    if (images.length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["existingImages"],
        message: "At least one image is required",
      });
    }

    if (images.length > 50) {
      ctx.addIssue({
        code: "custom",
        path: ["newImages"],
        message: "Maximum 50 media files allowed",
      });
    }

    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({
        code: "custom",
        path: ["newImages"],
        message: "Duplicate image IDs",
      });
    }

    if (
      new Set(orders).size !== orders.length ||
      orders.some((order) => order >= images.length)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["existingImages"],
        message: "Invalid image order",
      });
    }

    if (data.removedImageIds.some((id) => ids.includes(id))) {
      ctx.addIssue({
        code: "custom",
        path: ["removedImageIds"],
        message: "Removed image cannot remain in gallery",
      });
    }

    if (new Set(data.removedImageIds).size !== data.removedImageIds.length) {
      ctx.addIssue({
        code: "custom",
        path: ["removedImageIds"],
        message: "Duplicate removed image IDs",
      });
    }
  });
export type ListingTranslations = z.infer<typeof translationsSchema>;
