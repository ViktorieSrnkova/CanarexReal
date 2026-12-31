import { useEffect, useRef, useState } from "react";
import { Modal, Button, message } from "antd";
import { DndContext, closestCenter } from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import type { DragEndEvent } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import type { Gallery } from "../../types/api";
import { saveGallery } from "../../api/listings";
import { uploadMedia } from "../../services/mediaService";
import { PlayCircleFilled } from "@ant-design/icons";
import "../../styles/gallery.css";
import {
  LANGS,
  type GallerySavePayload,
  type LocalImage,
} from "../../types/gallery";
import { normalizeImageOrder } from "../../utils/normalizeImageOrder";
import { MEDIA_ACCEPT, validateMedia } from "../../utils/validateMedia";

type Props = {
  listingId: number;
  open: boolean;
  onClose: () => void;
  images: Gallery[];
  listingIndex: number;
};

export default function ListingGalleryModal({
  open,
  onClose,
  images,
  listingId,
  listingIndex,
}: Props) {
  const [localImages, setLocalImages] = useState<LocalImage[]>([]);
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [removedImageIds, setRemovedImageIds] = useState<number[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const getAlt = (img: LocalImage, langId: number) =>
    img.alts.find((a) => Number(a.lang) === Number(langId))?.text ?? "";
  useEffect(() => {
    if (!images) return;

    setLocalImages(
      images.map((img, index) => ({
        kind: "existing",
        id: img.id,
        url: img.url,
        order: img.order ?? index,
        mimeType: img.mimeType,
        alts: img.alts.map((a) => ({
          lang: Number(a.lang),
          text: a.text ?? "",
        })),
      })),
    );
  }, [images]);

  const getKey = (img: LocalImage): string =>
    img.kind === "existing" ? `e-${img.id}` : `n-${img.tempId}`;

  const updateAlt = (imageId: string, langId: number, value: string) => {
    setLocalImages((prev) =>
      prev.map((img) => {
        if (getKey(img) !== imageId) return img;

        const exists = img.alts.find((a) => a.lang === langId);

        return {
          ...img,
          alts: exists
            ? img.alts.map((a) =>
                a.lang === langId ? { ...a, text: value } : a,
              )
            : [...img.alts, { lang: langId, text: value }],
        };
      }),
    );
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    setLocalImages((items) => {
      const oldIndex = items.findIndex((i) => getKey(i) === active.id);
      const newIndex = items.findIndex((i) => getKey(i) === over.id);

      if (oldIndex === -1 || newIndex === -1) {
        return items;
      }

      return normalizeImageOrder(arrayMove(items, oldIndex, newIndex)).map(
        (image, index) => ({
          ...image,
          order: index,
        }),
      );
    });
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) {
      return;
    }
    const errors = Array.from(files)
      .map((file) => validateMedia(file))
      .filter((error): error is string => error !== null);

    if (errors.length > 0) {
      message.error(errors.join("\n"), 8);

      e.target.value = "";
      return;
    }
    if (localImages.length + files.length > 50) {
      message.error("Galerie může obsahovat maximálně 50 souborů.");
      e.target.value = "";
      return;
    }

    setUploading(true);

    const timeout = setTimeout(() => {
      setUploading(false);
    }, 10000);

    try {
      const uploadedImages: LocalImage[] = [];

      for (const file of Array.from(files)) {
        const uploaded = await uploadMedia(file, "properties", listingIndex);

        uploadedImages.push({
          kind: "new",
          tempId: crypto.randomUUID(),
          id: uploaded.id,
          file,
          url: URL.createObjectURL(file),
          order: 0,
          mimeType: uploaded.mimeType,
          alts: [],
        });
      }

      setLocalImages((prev) => {
        const merged = [...prev, ...uploadedImages];

        return normalizeImageOrder(merged).map((image, index) => ({
          ...image,
          order: index,
        }));
      });
    } catch (error) {
      console.error("R2 upload failed:", error);
      message.error("Nepodařilo se nahrát obrázek");
    } finally {
      clearTimeout(timeout);
      setUploading(false);
      e.target.value = "";
    }
  };

  const removeImage = (key: string) => {
    setLocalImages((prev) => {
      const img = prev.find((i) => getKey(i) === key);

      if (img?.kind === "existing") {
        setRemovedImageIds((r) => (r.includes(img.id) ? r : [...r, img.id]));
      } else if (img?.kind === "new") {
        URL.revokeObjectURL(img.url);
      }
      const remaining = prev.filter((i) => getKey(i) !== key);
      return normalizeImageOrder(remaining).map((image, index) => ({
        ...image,
        order: index,
      }));
    });
  };

  const handleOk = async () => {
    if (uploading || saving) {
      return;
    }

    if (localImages.length === 0) {
      message.error("Galerie musí obsahovat alespoň jeden obrázek.");
      return;
    }

    if (localImages.length > 50) {
      message.error("Galerie může obsahovat maximálně 50 souborů.");
      return;
    }

    if (!localImages[0]?.mimeType.startsWith("image/")) {
      message.error("Hlavní soubor musí být obrázek.");
      return;
    }
    setSaving(true);
    try {
      const payload: GallerySavePayload = {
        listingId,

        existingImages: localImages
          .filter(
            (i): i is Extract<LocalImage, { kind: "existing" }> =>
              i.kind === "existing",
          )
          .map((i) => ({
            id: i.id,
            order: i.order,
            alts: i.alts,
          })),

        newImages: localImages
          .filter(
            (i): i is Extract<LocalImage, { kind: "new" }> => i.kind === "new",
          )
          .map((i) => {
            if (i.id === undefined) {
              throw new Error("New image has no media id");
            }

            return {
              id: i.id,
              order: i.order,
              alts: i.alts,
            };
          }),

        removedImageIds,
      };

      await saveGallery(payload);
      message.success("Inzerát upraven");
      onClose();
    } catch (e) {
      message.error("Nepodařilo se upravit inzerát");
      console.error("SAVE GALLERY FAILED", e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title="Upravit galerii"
      open={open}
      onCancel={onClose}
      onOk={handleOk}
      okText="Uložit"
      cancelText="Zrušit"
      width={900}
      confirmLoading={saving}
    >
      <Button
        onClick={() => fileInputRef.current?.click()}
        style={{ marginBottom: 12 }}
        loading={uploading}
        disabled={uploading}
      >
        Přidat obrázek / video
      </Button>
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={MEDIA_ACCEPT}
        style={{ display: "none" }}
        onChange={handleUpload}
      />
      <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext
          items={localImages.map(getKey)}
          strategy={rectSortingStrategy}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
              gap: "12px",
            }}
          >
            {localImages.map((img, index) => (
              <SortableImage
                key={getKey(img)}
                image={img}
                isMain={index === 0}
                selected={selectedUid === getKey(img)}
                onDelete={() => removeImage(getKey(img))}
                onClick={() => setSelectedUid(getKey(img))}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
      {selectedUid && (
        <div style={{ marginTop: 12 }}>
          {LANGS.map((lang) => {
            const img = localImages.find((i) => getKey(i) === selectedUid);
            if (!img) return null;

            return (
              <div key={lang.id} style={{ marginBottom: 8 }}>
                <label>Alt text {lang.label}</label>
                <input
                  value={getAlt(img, lang.id)}
                  onChange={(e) =>
                    updateAlt(selectedUid, lang.id, e.target.value)
                  }
                  style={{
                    width: "100%",
                    padding: 8,
                    marginTop: 4,
                  }}
                />
              </div>
            );
          })}
        </div>
      )}
    </Modal>
  );
}
const VITE_API_URL = import.meta.env.VITE_API_URL;
function SortableImage({
  image,
  isMain,
  onDelete,
  onClick,
  selected,
}: {
  image: LocalImage;
  isMain: boolean;
  onDelete: () => void;
  onClick: () => void;
  selected: boolean;
}) {
  const getKey = (img: LocalImage): string =>
    img.kind === "existing" ? `e-${img.id}` : `n-${img.tempId}`;
  const { setNodeRef, attributes, listeners, transform, transition } =
    useSortable({ id: getKey(image) });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        width: "100%",
        height: "auto",
        aspectRatio: "3/2",
        position: "relative",
        border: selected ? "3px solid #52c41a" : "1px solid #ddd",
        overflow: "hidden",
        borderRadius: 6,
        cursor: "grab",
      }}
    >
      {isMain && (
        <div
          style={{
            position: "absolute",
            bottom: 4,
            right: 4,
            background: "#1890ff",
            color: "white",
            fontSize: 10,
            padding: "2px 6px",
            borderRadius: 4,
          }}
        >
          Hlavní
        </div>
      )}
      {image.mimeType.startsWith("video/") ? (
        <>
          <video
            src={
              image.url.startsWith("blob:")
                ? image.url
                : `${VITE_API_URL}${image.url}`
            }
            muted
            playsInline
            preload="metadata"
            onClick={onClick}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
              cursor: "default",
            }}
          />

          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: 42,
              height: 42,
              borderRadius: "50%",

              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              pointerEvents: "none",
            }}
          >
            <PlayCircleFilled className="play-btn" />
          </div>
        </>
      ) : (
        <img
          src={
            image.url.startsWith("blob:")
              ? image.url
              : `${VITE_API_URL}${image.url}`
          }
          onClick={onClick}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
            cursor: "default",
          }}
        />
      )}
      {isMain && (
        <div
          style={{
            position: "absolute",
            bottom: 4,
            right: 4,
            background: "#1890ff",
            color: "white",
            fontSize: 10,
            padding: "2px 6px",
            borderRadius: 4,
          }}
        >
          Hlavní
        </div>
      )}
      <div
        {...listeners}
        {...attributes}
        style={{
          position: "absolute",
          top: 4,
          left: 4,
          width: 18,
          height: 18,
          background: "rgba(0,0,0,0.5)",
          borderRadius: 4,
          cursor: "grab",
          touchAction: "none",
        }}
      />
      <button
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        style={{
          position: "absolute",
          top: 4,
          right: 4,
          background: "rgba(0,0,0,0.6)",
          color: "white",
          border: "none",
          cursor: "pointer",
        }}
      >
        ×
      </button>
    </div>
  );
}
