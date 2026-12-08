import "../../styles/forms/inqueryFormPart.css";
import ToggleGroup from "../General/ToggleGroup";
import RangeSlider from "../General/RangeSlider";
import { useT } from "../../i18n";
import type { FormValues, InquiryFormPatch } from "../../types/forms";
import type { FormErrorMap } from "./InqueryFormPartRHF";
import { useId } from "react";
import CheckboxOptions from "./CheckboxOptions";
import { useLang } from "../../hooks/i18n/useLang";
import type { ListingFilterValues } from "../../types/filters";

type SharedProps = {
  errors?: FormErrorMap;
  priceRange?: number[];
  sizeRange?: number[];
};

type FilterProps = SharedProps & {
  isFilter: true;
  value: ListingFilterValues;
  onChange: (patch: Partial<ListingFilterValues>) => void;
  hasDate: false;
};
type InquiryProps = SharedProps & {
  isFilter: false;
  value: FormValues;
  onChange: (patch: InquiryFormPatch) => void;
  hasDate: boolean;
};

type Props = FilterProps | InquiryProps;

export default function InqueryFormPart({
  isFilter,
  value,
  errors,
  onChange,
  hasDate,
  priceRange,
  sizeRange,
}: Props) {
  const t = useT();
  const id = useId();
  const { lang } = useLang();
  const radioDateId = `${id}-radioDateId`;
  const radioUnknownId = `${id}-radioUnknownId`;

  const mode = isFilter ? null : value.arrivalMode;

  const minPrice = priceRange?.[0] ?? 80000;
  const maxPrice = priceRange?.[1] ?? 2000000;

  const minSize = sizeRange?.[0] ?? 0;
  const maxSize = sizeRange?.[1] ?? 5000;
  return (
    <div className="inquiry-form">
      <ToggleGroup
        className="filter-type"
        label={t("form.type")}
        options={[
          { label: t("property_type.vila"), value: 3 },
          { label: t("property_type.apartment"), value: 1 },
          { label: t("property_type.house"), value: 2 },
          { label: t("property_type.land"), value: 5 },
        ]}
        value={value.type ?? []}
        onChange={(val) => onChange({ type: val })}
      />
      {errors?.type && <span className="error">{t("form.toggleErr")}</span>}
      <RangeSlider
        label={t("form.price")}
        valueLabel=" €"
        min={minPrice}
        max={maxPrice}
        step={10000}
        value={[value.priceFrom ?? minPrice, value.priceTo ?? maxPrice]}
        onChange={([min, max]) => onChange({ priceFrom: min, priceTo: max })}
        showNumberInputs
        minLabel={t("form.minPrice")}
        maxLabel={t("form.maxPrice")}
      />
      <RangeSlider
        label={t("form.size")}
        valueLabel=" m²"
        min={minSize}
        max={maxSize}
        step={1}
        value={[value.sizeFrom ?? minSize, value.sizeTo ?? maxSize]}
        onChange={([min, max]) => onChange({ sizeFrom: min, sizeTo: max })}
        showNumberInputs
        minLabel={t("form.minSize")}
        maxLabel={t("form.maxSize")}
      />
      <CheckboxOptions
        label={t("form.bedrooms")}
        options={[
          { label: "1", value: 1 },
          { label: "2", value: 2 },
          { label: "3", value: 3 },
          { label: "4", value: 4 },
          { label: "5+", value: 5 },
        ]}
        value={value.bedrooms ?? []}
        onChange={(val) => onChange({ bedrooms: val })}
      />
      {errors?.bedrooms && <span className="error">{t("form.toggleErr")}</span>}
      <CheckboxOptions
        label={t("form.bathrooms")}
        options={[
          { label: "1", value: 1 },
          { label: "2", value: 2 },
          { label: "3", value: 3 },
          { label: "4", value: 4 },
          { label: "5+", value: 5 },
        ]}
        value={value.bathrooms ?? []}
        onChange={(val) => onChange({ bathrooms: val })}
      />
      {errors?.bathrooms && (
        <span className="error">{t("form.toggleErr")}</span>
      )}
      {!isFilter && hasDate && (
        <div className="field" id="arrival-field">
          <span>{t("form.since") + "*"}</span>

          <div className="radio-group">
            <label htmlFor={radioDateId}>
              <input
                id={radioDateId}
                type="radio"
                checked={mode === "date"}
                onChange={() => onChange({ arrivalMode: "date" })}
              />
              {t("form.date")}
            </label>

            <label htmlFor={radioUnknownId}>
              <input
                id={radioUnknownId}
                type="radio"
                checked={mode === "unknown"}
                onChange={() =>
                  onChange({
                    arrivalMode: "unknown",
                    arrival: undefined,
                  })
                }
              />
              {t("form.unsetDate")}
            </label>
          </div>

          {mode === "date" && (
            <div className="date-input-wrapper">
              {!value.arrival && (
                <span className="date-placeholder">dd.mm.rrrr </span>
              )}

              <input
                type="date"
                id="arrival"
                name="arrival"
                lang={
                  lang === "cs" ? "cs-CZ" : lang === "sk" ? "sk-SK" : "en-GB"
                }
                value={
                  value.arrival
                    ? new Date(value.arrival).toISOString().split("T")[0]
                    : ""
                }
                onChange={(e) =>
                  onChange({
                    arrival: e.target.value ? new Date(e.target.value) : null,
                  })
                }
              />
            </div>
          )}

          {errors?.arrivalMode && (
            <span className="error">{t("form.checkErr")}</span>
          )}

          {mode === "date" && errors?.arrival && (
            <span className="error">{t("form.dateErr")}</span>
          )}
        </div>
      )}
    </div>
  );
}
