import { z } from "zod";
import type { Prisma } from "@prisma/client";

export type JsonValue = z.infer<ReturnType<typeof z.json>>;

export type EditorMark = {
  type: string;
  attrs?: Record<string, JsonValue> | undefined;
};

export type EditorNode = {
  type: string;
  content?: EditorNode[] | undefined;
  attrs?: Record<string, JsonValue> | undefined;
  marks?: EditorMark[] | undefined;
  text?: string | undefined;
};

const editorAttributesSchema = z.record(z.string(), z.json());

const editorMarkSchema = z.object({
  type: z.string().min(1),
  attrs: editorAttributesSchema.optional(),
});

const editorNodeSchema: z.ZodType<EditorNode> = z.lazy(() =>
  z
    .object({
      type: z.string().min(1),
      content: z.array(editorNodeSchema).optional(),
      attrs: editorAttributesSchema.optional(),
      marks: z.array(editorMarkSchema).optional(),
      text: z.string().optional(),
    })
    .superRefine((node, ctx) => {
      if (node.type === "text" && node.text === undefined) {
        ctx.addIssue({
          code: "custom",
          path: ["text"],
          message: "Text node must contain text",
        });
      }
    }),
);

export const editorContentSchema = z
  .object({
    type: z.literal("doc"),
    content: z.array(editorNodeSchema).optional(),
  })
  .transform((document): Prisma.InputJsonObject => {
    return JSON.parse(JSON.stringify(document));
  });

export const hasEditorContent = (node: unknown): boolean => {
  if (!node || typeof node !== "object") {
    return false;
  }

  const value = node as EditorNode;

  if (value.type === "text") {
    return Boolean(value.text?.trim());
  }

  if (value.type === "image" || value.type === "horizontalRule") {
    return true;
  }

  return value.content?.some(hasEditorContent) ?? false;
};
