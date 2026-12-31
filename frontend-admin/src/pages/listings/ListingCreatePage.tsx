import {
  Button,
  Form,
  Input,
  message,
  Select,
  Switch,
  Tabs,
  Tooltip,
  Typography,
  Upload,
} from "antd";
import {
  emptyEditorContentListing,
  FEATURES,
  OBLASTI,
  PROPERTY_TYPE_OPTIONS,
  type AddressOption,
  type CreateAdFormValues,
  type EditorContentState,
} from "../../types/listing_form";
import type { Language } from "../../types/general";
import { Row, Col } from "antd";
import ToggleButton from "../../components/listings/ToggleButton";
import { DndContext, closestCenter } from "@dnd-kit/core";
import type { RcFile, UploadFile } from "antd/es/upload";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
} from "@dnd-kit/sortable";
import SortableImage from "../../components/listings/SortableImage";
import { useAddressSearch } from "../../hooks/useAddressSearch";
import { useMedia } from "../../hooks/useMedia";
import { useListingSubmit } from "../../hooks/useListingForm";
import { useEffect, useRef, useState } from "react";
import {
  checkListingIndex,
  editListingTexts,
  postListing,
} from "../../api/listings";
import { useEditedListing } from "../../hooks/useEditListing";
import RichTextEditor from "../../components/editor/RichTextEditor";
import { uploadMedia } from "../../services/mediaService";
import { normalizeImageOrder } from "../../utils/normalizeImageOrder";
import { MEDIA_ACCEPT } from "../../utils/validateMedia";
import {
  validateListingTranslations,
  type TranslationErrors,
} from "../../utils/validateListingTranslations";

type Props = {
  initialData?: CreateAdFormValues;
  onSuccess?: () => void;
  onClose?: () => void;
};

const ListingCreatePage: React.FC<Props> = ({
  initialData,
  onSuccess,
  onClose,
}) => {
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [editorContent, setEditorContent] = useState<EditorContentState>(
    emptyEditorContentListing,
  );
  const languages: Language[] = ["cs", "en", "sk"];
  const isEditMode = !!initialData;
  const hasInitialData = typeof initialData?.id === "number";
  const id = initialData?.id;
  const [selectedAddress, setSelectedAddress] = useState<AddressOption | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const [translationErrors, setTranslationErrors] = useState<TranslationErrors>(
    {},
  );
  const [form] = Form.useForm<CreateAdFormValues>();
  const {
    images,
    uploading,
    handleUpload,
    setImages,
    setUploading,
    handlePickImages,
  } = useMedia(form);
  const { options, searchAddress } = useAddressSearch();
  const processedUids = useRef(new Set<string>());
  const { buildPayload } = useListingSubmit(selectedAddress, editorContent);
  const { buildEditPayload } = useEditedListing(
    selectedAddress,
    initialData,
    editorContent,
    setEditorContent,
  );

  const onFinish = async (values: CreateAdFormValues) => {
    const errors = validateListingTranslations(values, editorContent);

    if (Object.keys(errors).length > 0) {
      setTranslationErrors(errors);

      const firstErrorLanguage = (["cs", "en", "sk"] as const).find((lang) =>
        Object.keys(errors).some((key) =>
          key.startsWith(`translations.${lang}.`),
        ),
      );

      if (firstErrorLanguage) {
        setActiveTab(firstErrorLanguage);
      }

      message.error("Zkontrolujte vyplnění překladů.");
      return;
    }

    setTranslationErrors({});

    if (!selectedAddress) {
      message.error("Vyber platnou adresu z nabídky.");
      return;
    }
    if (!images.length && !isEditMode) {
      message.error("Musíš nahrát obrázky");
      return;
    }
    if (!isEditMode && !images[0]?.mimeType.startsWith("image/")) {
      message.error("Hlavní soubor musí být obrázek.");
      return;
    }

    setLoading(true);

    try {
      if (hasInitialData && id) {
        const mergedValues = {
          ...values,
          translations: languages.reduce(
            (acc, lang) => {
              const original = initialData.translations[lang];
              const edited = values.translations?.[lang];

              acc[lang] = {
                ...original,
                ...(edited?.title != null && { title: edited.title }),
              };

              return acc;
            },
            {} as CreateAdFormValues["translations"],
          ),
        };
        const payload = await buildEditPayload(mergedValues);

        console.log("EDIT PAYLOAD:", payload);
        await editListingTexts(id, payload);

        message.success("Inzerát upraven");
        onSuccess?.();
        onClose?.();
      } else {
        setUploading(true);
        const uploadedMedia = await Promise.all(
          images.map((image) =>
            uploadMedia(image.file, "properties", Number(values.listingIndex)),
          ),
        );
        setUploading(false);

        const payload = await buildPayload(values, uploadedMedia);
        console.log("CREATE PAYLOAD:", payload);

        await postListing(payload);
        message.success("Inzerát vytvořen");

        onSuccess?.();
        form.resetFields();
        setImages([]);
        setFileList([]);
        setEditorContent(emptyEditorContentListing);
      }
    } catch (error) {
      console.error("Listing submission failed:", error);

      const apiError = (
        error as {
          response?: {
            data?: {
              message?: string;
              error?: string;
              code?: string;
              errors?: {
                field: string;
                message: string;
              }[];
            };
          };
        }
      ).response?.data;

      if (apiError?.code === "VALIDATION_ERROR" && apiError.errors) {
        const errors = Object.fromEntries(
          apiError.errors.map(({ field, message }) => [field, message]),
        );

        setTranslationErrors(errors);

        const firstErrorLanguage = (["cs", "en", "sk"] as const).find((lang) =>
          Object.keys(errors).some((key) =>
            key.startsWith(`translations.${lang}.`),
          ),
        );

        if (firstErrorLanguage) {
          setActiveTab(firstErrorLanguage);
        }

        message.error("Zkontrolujte vyplnění formuláře.");
        return;
      }

      const fallbackMessage = isEditMode
        ? "Chyba při úpravě inzerátu"
        : "Chyba při vytváření inzerátu";

      message.error(apiError?.message ?? apiError?.error ?? fallbackMessage);
    } finally {
      setLoading(false);
      setUploading(false);
    }
  };
  const [activeTab, setActiveTab] = useState<Language>("cs");
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!initialData) return;
    if (initializedRef.current) return;

    initializedRef.current = true;

    const { translations, ...rest } = initialData;

    form.setFieldsValue({
      ...rest,
      translations: {
        cs: {
          title: translations?.cs?.title,
        },
        en: {
          title: translations?.en?.title,
        },
        sk: {
          title: translations?.sk?.title,
        },
      },
    });

    if (initialData.address) {
      setSelectedAddress(initialData.address);
    }
  }, [initialData, form]);

  return (
    <div
      onFocusCapture={() => {
        if (uploading) setUploading(false);
      }}
    >
      <Typography.Title level={2}>
        {!isEditMode ? "Vytvořit inzerát" : "Upravit inzerát"}
      </Typography.Title>
      <Form
        layout="vertical"
        onFinish={onFinish}
        form={form}
        initialValues={!isEditMode ? { oblast_prodeje: "Tenerife" } : undefined}
        onFinishFailed={({ errorFields }) => {
          if (errorFields.length > 0) {
            const firstError = errorFields[0];
            form.scrollToField(firstError.name, {
              behavior: "smooth",
              block: "center",
            });
            message.error(
              `Chyba ve formuláři: ${firstError.errors[0] || "Zkontroluj pole"}`,
            );
          }
        }}
      >
        {!isEditMode && (
          <div
            className="switch-row"
            style={{
              display: "flex",
              alignItems: "center",
              marginBottom: 16,
              padding: 10,
              backgroundColor: "#c7f1f765",
              borderRadius: 8,
              gap: 16,
            }}
          >
            <span style={{ marginLeft: 8 }}>Viditelnost inzerátu:</span>

            <Form.Item
              name="isOnHomepage"
              label=""
              valuePropName="checked"
              initialValue={true}
              style={{ marginBottom: 0 }}
            >
              <Switch />
            </Form.Item>
          </div>
        )}
        <div
          className="input-group"
          style={{
            display: "flex",
            flexDirection: "row",
            flexWrap: "wrap",
            columnGap: 16,
          }}
        >
          <Form.Item
            required
            name="listingIndex"
            label="Index Inzerátu"
            validateTrigger="onBlur"
            getValueFromEvent={(e) => e.target.value.replace(/\D/g, "")}
            rules={[
              {
                required: true,
                message: "Zadej index",
              },
              {
                validator: async (_, value) => {
                  if (!value) return;
                  const index = Number(value);

                  if (
                    !Number.isSafeInteger(index) ||
                    index <= 0 ||
                    index > 999999999
                  ) {
                    throw new Error("Neplatný index nemovitosti");
                  }
                  if (
                    isEditMode &&
                    Number(value) === initialData?.listingIndex
                  ) {
                    return;
                  }

                  const exists = await checkListingIndex(
                    Number(value),
                    isEditMode ? initialData?.id : undefined,
                  );

                  if (exists) {
                    throw new Error("Index už existuje");
                  }
                },
              },
            ]}
          >
            <Input
              maxLength={9}
              style={{ maxWidth: 120, fontSize: "16px" }}
              inputMode="numeric"
            />
          </Form.Item>
          <Form.Item
            required
            rules={[{ required: true, message: "Vyplň cenu" }]}
            name="price"
            label="Cena v €"
            normalize={(value) => {
              if (!value) return value;
              return value.toString().replace(/\s|\D/g, "");
            }}
            getValueProps={(value) => ({
              value: value ? Number(value).toLocaleString("cs-CZ") : "",
            })}
          >
            <Input
              maxLength={9}
              style={{ maxWidth: 120, fontSize: "16px" }}
              inputMode="numeric"
            />
          </Form.Item>
          <Form.Item
            required
            rules={[{ required: true, message: "Vyplň ložnice" }]}
            name="bedrooms"
            label="Počet ložnic"
            getValueFromEvent={(e) => e.target.value.replace(/\D/g, "")}
          >
            <Input
              maxLength={2}
              style={{ maxWidth: 100, fontSize: "16px" }}
              inputMode="numeric"
            />
          </Form.Item>
          <Form.Item
            required
            rules={[{ required: true, message: "Vyplň koupelny" }]}
            name="bathrooms"
            label="Počet koupelen"
            getValueFromEvent={(e) => e.target.value.replace(/\D/g, "")}
          >
            <Input
              maxLength={2}
              style={{ maxWidth: 120, fontSize: "16px" }}
              inputMode="numeric"
            />
          </Form.Item>
          <Form.Item
            required
            rules={[{ required: true, message: "Vyplň velikost" }]}
            name="area"
            label="Velikost v m²"
            getValueFromEvent={(e) => e.target.value.replace(/\D/g, "")}
          >
            <Input
              maxLength={9}
              style={{ maxWidth: 120, fontSize: "16px" }}
              inputMode="numeric"
            />
          </Form.Item>
          <Form.Item
            required
            rules={[{ required: true, message: "Vyplň lokaci" }]}
            name={"locationName"}
            label="Lokace"
          >
            <Input maxLength={21} style={{ fontSize: "16px" }} />
          </Form.Item>

          <Form.Item
            required
            name="oblast_prodeje"
            label="Oblast Prodeje"
            rules={[
              {
                required: true,
                message: "Vyber oblast prodeje (např. Tenerife)",
              },
            ]}
          >
            <Select options={[...OBLASTI]} style={{ fontSize: "16px" }} />
          </Form.Item>
          <Form.Item
            required
            name="propertyType"
            label="Typ nemovitosti"
            rules={[{ required: true, message: "Vyber typ nemovitosti" }]}
          >
            <Select
              options={[...PROPERTY_TYPE_OPTIONS]}
              style={{ fontSize: "16px" }}
            />
          </Form.Item>
          <Form.Item
            rules={[{ required: false }]}
            name="komplex"
            label="Komplex (nepovinné)"
          >
            <Input style={{ fontSize: "16px" }} />
          </Form.Item>
          <Form.Item
            required
            rules={[{ required: true, message: "Vyplň adresu" }]}
            name="address"
            label="Adresa - pokud nenajde adresu zadej souřadnice a vyber z nabídky např: 28.0975882,-16.7408147"
            style={{ width: "100%" }}
          >
            <Select
              showSearch={{
                filterOption: false,
                onSearch: searchAddress,
              }}
              labelInValue
              options={options.map((item) => ({
                value: item.value,
                label: item.label,
              }))}
              onChange={(val) => {
                const found = options.find((o) => o.value === val.value);

                setSelectedAddress(found ?? null);
              }}
              style={{ width: "100%", color: "#000", fontSize: "16px" }}
            />
          </Form.Item>
          <Form.Item
            name="fullAddress"
            label="Adresa pro zobrazení na webu (nepovinné - jen když pole adresy nesouhlasí)"
            style={{ width: "100%" }}
          >
            <Input
              placeholder="Např. Calle ... , Costa Adeje, Tenerife"
              style={{ width: "100%", color: "#000", fontSize: "16px" }}
            />
          </Form.Item>
        </div>
        <Row gutter={[8, 0]}>
          {FEATURES.map((feature) => (
            <Col key={feature.value}>
              <Form.Item
                name={["features", String(feature.value)]}
                valuePropName="value"
                initialValue={false}
              >
                <ToggleButton label={feature.label} />
              </Form.Item>
            </Col>
          ))}
        </Row>
        {!isEditMode && (
          <>
            <div
              className="upload-row"
              style={{
                display: "flex",
                alignItems: "center",
                columnGap: 16,
                padding: "4px 4px 4px 0",
              }}
            >
              <Upload
                multiple
                accept={MEDIA_ACCEPT}
                beforeUpload={() => false}
                fileList={fileList}
                showUploadList={false}
                onChange={(info) => {
                  const newFiles = info.fileList
                    .filter((f) => !processedUids.current.has(f.uid))
                    .map((f) => f.originFileObj)
                    .filter((f): f is RcFile => !!f);

                  newFiles.forEach((f) => processedUids.current.add(f.uid));

                  if (newFiles.length > 0) {
                    handleUpload(newFiles);
                  }

                  setFileList([]);
                }}
              >
                <Button
                  type="primary"
                  loading={uploading}
                  onClick={handlePickImages}
                >
                  {uploading ? "Nahrávám..." : "Nahrát obrázky a videa"}
                </Button>
              </Upload>
            </div>

            {images.length > 0 && (
              <Tooltip title="Pořadí obrázků můžeš měnit přetažením myší">
                <Typography.Text
                  style={{
                    display: "block",
                    color: "#888",
                  }}
                >
                  Pořadí obrázků lze upravit jejich uchopením jejich tmavého
                  čtverečku v levém horním rohu a přetažením myši. Video nelze
                  dát na první místo!
                </Typography.Text>
              </Tooltip>
            )}
            <div className="spacer" style={{ marginBottom: 16 }}>
              <DndContext
                collisionDetection={closestCenter}
                onDragEnd={(event) => {
                  const { active, over } = event;
                  if (!over || active.id === over.id) return;

                  setImages((items) => {
                    const oldIndex = items.findIndex(
                      (i) => i.uid === active.id,
                    );
                    const newIndex = items.findIndex((i) => i.uid === over.id);

                    if (oldIndex === -1 || newIndex === -1) {
                      return items;
                    }

                    return normalizeImageOrder(
                      arrayMove(items, oldIndex, newIndex),
                    );
                  });
                }}
              >
                <SortableContext
                  items={images.map((i) => i.uid)}
                  strategy={rectSortingStrategy}
                >
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {images.map((img, index) => (
                      <SortableImage
                        key={img.uid}
                        id={img.uid}
                        image={img}
                        isMain={index === 0}
                        onDelete={() => {
                          URL.revokeObjectURL(img.url);
                          setImages((prev) =>
                            prev.filter((i) => i.uid !== img.uid),
                          );
                          setFileList((prev) =>
                            prev.filter((f) => f.uid !== img.uid),
                          );
                        }}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            </div>
          </>
        )}
        <Form.Item
          hidden
          rules={[
            {
              validator: () => {
                if (images.length === 0) {
                  return Promise.reject("Musíš nahrát alespoň jeden obrázek");
                }
                return Promise.resolve();
              },
            },
          ]}
        />
        <Tabs
          activeKey={activeTab}
          onChange={(key) => setActiveTab(key as Language)}
          type="card"
          destroyOnHidden={false}
          tabBarStyle={{
            borderBottom: "1px solid #1890ff",
          }}
          style={{
            backgroundColor: "#c7f1f765",
            padding: 20,
            borderRadius: 8,
          }}
          items={languages.map((lang) => ({
            key: lang,
            label: lang.toUpperCase(),
            forceRender: true,
            children: (
              <>
                <Form.Item
                  name={["translations", lang, "title"]}
                  label="Název inzerátu"
                  validateStatus={
                    translationErrors[`translations.${lang}.title`]
                      ? "error"
                      : undefined
                  }
                  help={translationErrors[`translations.${lang}.title`]}
                >
                  <Input style={{ fontSize: "16px" }} />
                </Form.Item>
                <Form.Item
                  name={["translations", lang, "description"]}
                  label="Popis"
                  getValueFromEvent={() => undefined}
                  validateStatus={
                    translationErrors[`translations.${lang}.description`]
                      ? "error"
                      : undefined
                  }
                  help={translationErrors[`translations.${lang}.description`]}
                >
                  <RichTextEditor
                    version="normal"
                    content={editorContent[lang].description}
                    hasError={Boolean(
                      translationErrors[`translations.${lang}.description`],
                    )}
                    onChange={(content) => {
                      setEditorContent((prev) => ({
                        ...prev,
                        [lang]: {
                          ...prev[lang],
                          description: content,
                        },
                      }));
                    }}
                  />
                </Form.Item>
                <Form.Item
                  name={["translations", lang, "details"]}
                  label="Hlavní charakteristiky nemovitosti - pouze odrážky seznamu!"
                  getValueFromEvent={() => undefined}
                  validateStatus={
                    translationErrors[`translations.${lang}.details`]
                      ? "error"
                      : undefined
                  }
                  help={translationErrors[`translations.${lang}.details`]}
                >
                  <RichTextEditor
                    version="normal"
                    content={editorContent[lang].details}
                    hasError={Boolean(
                      translationErrors[`translations.${lang}.details`],
                    )}
                    onChange={(content) => {
                      setEditorContent((prev) => ({
                        ...prev,
                        [lang]: {
                          ...prev[lang],
                          details: content,
                        },
                      }));
                    }}
                  />
                </Form.Item>
              </>
            ),
          }))}
        />

        {images.length === 0 && !isEditMode && (
          <Typography.Text type="danger">
            Musíš nahrát alespoň jeden obrázek, aby bylo možné vytvořit inzerát
          </Typography.Text>
        )}
        <Form.Item style={{ marginTop: 24 }}>
          <Button
            type="primary"
            htmlType="submit"
            size="large"
            block
            loading={loading}
            disabled={images.length === 0 && !isEditMode}
          >
            {!isEditMode ? " Vytvořit inzerát" : "Uložit úpravy"}
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default ListingCreatePage;
