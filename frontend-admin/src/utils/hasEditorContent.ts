import type { JSONContent } from "@tiptap/react";

export const hasEditorContent = (node?: JSONContent | null): boolean => {
  if (!node) return false;

  if (node.type === "text") {
    return Boolean(node.text?.trim());
  }

  if (node.type === "image" || node.type === "horizontalRule") {
    return true;
  }

  return node.content?.some(hasEditorContent) ?? false;
};
