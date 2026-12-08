import { useFormContext, useWatch } from "react-hook-form";
import InqueryFormPart from "./InqueryFormPart";
import type { FormValues } from "../../types/forms";

export type FormErrorMap = Partial<Record<keyof FormValues, string>>;

export default function InqueryFormPartRHF() {
  const { control, getValues, setValue, formState } =
    useFormContext<FormValues>();

  const [
    type,
    priceFrom,
    priceTo,
    sizeFrom,
    sizeTo,
    bedrooms,
    bathrooms,
    arrivalMode,
    arrival,
  ] = useWatch({
    control,
    name: [
      "type",
      "priceFrom",
      "priceTo",
      "sizeFrom",
      "sizeTo",
      "bedrooms",
      "bathrooms",
      "arrivalMode",
      "arrival",
    ],
  });

  const value = {
    ...getValues(),
    type,
    priceFrom,
    priceTo,
    sizeFrom,
    sizeTo,
    bedrooms,
    bathrooms,
    arrivalMode,
    arrival,
  };

  const errorsMap: FormErrorMap = Object.fromEntries(
    Object.entries(formState.errors).map(([k, v]) => [
      k as keyof FormValues,
      (v as { message?: string })?.message ?? "",
    ]),
  );

  return (
    <InqueryFormPart
      isFilter={false}
      value={value}
      errors={errorsMap}
      hasDate={true}
      onChange={(patch) => {
        Object.entries(patch).forEach(([key, val]) => {
          setValue(key as keyof FormValues, val, {
            shouldDirty: true,
            shouldValidate: true,
          });
        });
      }}
    />
  );
}
