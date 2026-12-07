import type { FormInstance } from "antd";
import React, { useEffect } from "react";
import type { CreateAdFormValues } from "../types/listing_form";
import type { RcFile } from "antd/es/upload/interface";
import type { MediaItem } from "../types/media";
import { normalizeImageOrder } from "../utils/normalizeImageOrder";
import { message } from "antd";
import { validateMedia } from "../utils/validateMedia";

export function useMedia(form: FormInstance<CreateAdFormValues>) {
  const [images, setImages] = React.useState<MediaItem[]>([]);
  const [uploading, setUploading] = React.useState(false);

  const handlePickImages = () => {
    setUploading(true);
  };

  const handleUpload = (fileList: RcFile[]) => {
    if (fileList.length > 50) {
      message.error("Můžete vybrat maximálně 50 souborů.");

      setUploading(false);
      return;
    }

    const errors = fileList
      .map((file) => validateMedia(file))
      .filter((error): error is string => error !== null);

    if (errors.length > 0) {
      message.error(errors.join("\n"), 8);

      setUploading(false);
      return;
    }

    setUploading(true);

    requestAnimationFrame(() => {
      const mapped = fileList.map((file) => ({
        uid: file.uid,
        file,
        url: URL.createObjectURL(file),
        mimeType: file.type,
      }));

      setImages(normalizeImageOrder(mapped));
      setUploading(false);
    });
  };

  useEffect(() => {
    form.setFieldValue("gallery", images);

    return () => {
      images.forEach((img) => URL.revokeObjectURL(img.url));
    };
  }, [images]);

  return {
    images,
    setImages,
    uploading,
    handleUpload,
    handlePickImages,
    setUploading,
  };
}
