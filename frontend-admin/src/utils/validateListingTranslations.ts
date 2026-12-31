import type {
  CreateAdFormValues,
  EditorContentState,
} from "../types/listing_form";
import { hasEditorContent } from "./hasEditorContent";

export type TranslationErrors = Record<string, string>;

export const validateListingTranslations = (
  values: CreateAdFormValues,
  editorContent: EditorContentState,
): TranslationErrors => {
  const errors: TranslationErrors = {};

  const languages = ["cs", "en", "sk"] as const;

  for (const lang of languages) {
    const title = values.translations?.[lang]?.title?.trim() ?? "";
    const description = hasEditorContent(editorContent[lang]?.description);
    const details = hasEditorContent(editorContent[lang]?.details);

    const filled = {
      title: title.length > 0,
      description,
      details,
    };

    const anyFilled = Object.values(filled).some(Boolean);

    if (!anyFilled) continue;

    if (!filled.title) {
      errors[`translations.${lang}.title`] = "Vyplňte nadpis.";
    }

    if (!filled.description) {
      errors[`translations.${lang}.description`] = "Vyplňte popis.";
    }

    if (!filled.details) {
      errors[`translations.${lang}.details`] = "Vyplňte detaily.";
    }
  }

  return errors;
};
