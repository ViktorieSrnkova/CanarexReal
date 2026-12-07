import { z } from "zod";
import { editorContentSchema } from "./editor.schema.js";
import { MAX_INT } from "../constants.js";
const idSchema = z.number().int().min(1).max(MAX_INT);

const newsTranslationSchema = z.object({
  title: z.string().trim(),
  text: editorContentSchema.nullable(),
  alt: z.string().trim(),
});
export type NewsTranslationInput = z.infer<typeof newsTranslationSchema>;
const newsBaseSchema = z
  .object({
    visible: z.boolean(),

    translations: z.object({
      cs: newsTranslationSchema,
      en: newsTranslationSchema,
      sk: newsTranslationSchema,
    }),

    mainImageId: idSchema.optional(),
    existingImageId: idSchema.optional(),
  })
  .refine(
    (data) =>
      Object.values(data.translations).some(
        (translation) => translation.title.length > 0,
      ),
    {
      path: ["translations"],
      message: "At least one title is required",
    },
  );
export const createNewsSchema = newsBaseSchema.safeExtend({
  mainImageId: idSchema,
  existingImageId: z.never().optional(),
});

export const editNewsSchema = newsBaseSchema.refine(
  (data) =>
    (data.mainImageId !== undefined) !== (data.existingImageId !== undefined),
  {
    path: ["mainImageId"],
    message: "Exactly one main image is required",
  },
);
