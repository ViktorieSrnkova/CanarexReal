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

  const handleUpload = (fileList: RcFile[]): RcFile[] => {
    const validFiles = fileList.filter((file) => {
      const error = validateMedia(file);

      if (error) {
        message.error(error, 8);
        return false;
      }

      return true;
    });

    const remaining = Math.max(0, 50 - images.length);

    const acceptedFiles = validFiles.slice(0, remaining);
    const rejectedCount = validFiles.length - acceptedFiles.length;

    if (rejectedCount > 0) {
      message.error(
        `Galerie může obsahovat maximálně 50 souborů. Přidáno ${acceptedFiles.length} z ${validFiles.length} nových souborů.`,
      );
    }

    if (acceptedFiles.length === 0) {
      setUploading(false);
      return [];
    }

    setUploading(true);

    const mapped = acceptedFiles.map((file) => ({
      uid: file.uid,
      file,
      url: URL.createObjectURL(file),
      mimeType: file.type,
    }));

    setImages((prev) => normalizeImageOrder([...prev, ...mapped]));

    setUploading(false);

    return acceptedFiles;
  };

  const imagesRef = React.useRef(images);

  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  useEffect(() => {
    form.setFieldValue("gallery", images);
  }, [images, form]);

  useEffect(() => {
    return () => {
      imagesRef.current.forEach((img) => URL.revokeObjectURL(img.url));
    };
  }, []);

  return {
    images,
    setImages,
    uploading,
    handleUpload,
    handlePickImages,
    setUploading,
  };
}
