import { useEffect } from "react";
import type {
  AddressOption,
  CreateAdFormValues,
  CreateAdPayload,
  EditorContentState,
} from "../types/listing_form";
import { hasEditorContent } from "../utils/hasEditorContent";

export const useEditedListing = (
  selectedAddress: AddressOption | null,
  initialData: CreateAdFormValues | undefined,
  editorContent: EditorContentState,
  setEditorContent: React.Dispatch<React.SetStateAction<EditorContentState>>,
) => {
  useEffect(() => {
    if (!initialData) {
      setEditorContent({
        cs: {},
        en: {},
        sk: {},
      });
      return;
    }

    setEditorContent({
      cs: {
        description: initialData.translations.cs?.description,
        details: initialData.translations.cs?.details,
      },
      en: {
        description: initialData.translations.en?.description,
        details: initialData.translations.en?.details,
      },
      sk: {
        description: initialData.translations.sk?.description,
        details: initialData.translations.sk?.details,
      },
    });
  }, [initialData, setEditorContent]);

  const buildEditPayload = async (values: CreateAdFormValues) => {
    const cleanedTranslations: CreateAdPayload["translations"] = {};

    for (const lang of ["cs", "en", "sk"] as const) {
      const base = values.translations?.[lang];

      const title = base?.title?.trim() ?? "";

      const description = hasEditorContent(editorContent[lang].description)
        ? editorContent[lang].description
        : undefined;

      const details = hasEditorContent(editorContent[lang].details)
        ? editorContent[lang].details
        : undefined;

      const cleaned = {
        title,
        description,
        details,
      };

      const hasAnyValue = title || description || details;

      if (hasAnyValue) {
        cleanedTranslations[lang] = cleaned;
      }
    }

    return {
      index: Number(values.listingIndex),
      price: Number(values.price),
      bedrooms: Number(values.bedrooms),
      bathrooms: Number(values.bathrooms),
      size: Number(values.area),
      location: values.locationName,
      propertyType: values.propertyType,
      attributes: values.features ?? {},
      translations: cleanedTranslations,
      komplex: values.komplex,
      oblast_prodeje: values.oblast_prodeje,
      address: selectedAddress
        ? {
            value: selectedAddress.value,
            label: selectedAddress.label,
            lat: selectedAddress.lat,
            lon: selectedAddress.lon,
          }
        : null,
    };
  };
  return {
    buildEditPayload,
  };
};
