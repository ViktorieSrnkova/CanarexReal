import type {
  AddressOption,
  CreateAdFormValues,
  CreateAdPayload,
  EditorContentState,
} from "../types/listing_form";

import type { MediaUploadResult } from "../types/media";
import { hasEditorContent } from "../utils/hasEditorContent";

export const useListingSubmit = (
  selectedAddress: AddressOption | null,
  editorContent: EditorContentState,
) => {
  const buildPayload = async (
    values: CreateAdFormValues,
    uploadedMedia: MediaUploadResult[],
  ): Promise<CreateAdPayload> => {
    const cleanedTranslations: CreateAdPayload["translations"] = {};

    for (const lang of ["cs", "en", "sk"] as const) {
      const base = values.translations?.[lang];

      const descEditor = editorContent[lang]?.description;
      const detailsEditor = editorContent[lang]?.details;

      const title = base?.title?.trim() ?? "";
      const description = hasEditorContent(descEditor) ? descEditor : undefined;
      const details = hasEditorContent(detailsEditor)
        ? detailsEditor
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
      showOnHomepage: values.isOnHomepage,
      komplex: values.komplex,
      oblast_prodeje: values.oblast_prodeje,
      attributes: values.features ?? {},

      translations: cleanedTranslations,

      media: uploadedMedia.map((media, index) => ({
        id: media.id,
        order: index,
        mimeType: media.mimeType,
      })),

      address: selectedAddress
        ? {
            value: selectedAddress.value,
            label: values.fullAddress?.trim() || selectedAddress.label,
            lat: selectedAddress.lat,
            lon: selectedAddress.lon,
          }
        : null,
    };
  };

  return {
    buildPayload,
  };
};
