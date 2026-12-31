import { useEffect, useMemo, useState } from "react";
import type { SetStateAction } from "react";
import { useSearchParams } from "react-router-dom";
import { useRanges } from "../RangesContext";
import type { ListingFilters, ListingFilterValues } from "../types/filters";

const FALLBACK_RANGE: [number, number] = [0, 1];

function parseArray(val: string | null): number[] {
  if (!val) return [];

  return val
    .split(",")
    .filter((item) => item.trim() !== "")
    .map(Number)
    .filter((item) => Number.isInteger(item) && item > 0);
}

function parseOptionalNumber(value: string | null) {
  if (value === null || value.trim() === "") return undefined;

  const number = Number(value);

  return Number.isFinite(number) ? number : undefined;
}

export function useListingFilters() {
  const ranges = useRanges();

  const [searchParams, setSearchParams] = useSearchParams();

  const [filtersOpen, setFiltersOpen] = useState(false);

  const [draftFilters, setDraftFilters] = useState<ListingFilterValues | null>(
    null,
  );

  const rangesReady = ranges !== null;
  const priceRange = ranges?.price ?? FALLBACK_RANGE;
  const sizeRange = ranges?.size ?? FALLBACK_RANGE;

  const typeParam = searchParams.get("type");
  const priceFromParam = searchParams.get("priceFrom");
  const priceToParam = searchParams.get("priceTo");
  const sizeFromParam = searchParams.get("sizeFrom");
  const sizeToParam = searchParams.get("sizeTo");
  const bedroomsParam = searchParams.get("bedrooms");
  const bathroomsParam = searchParams.get("bathrooms");

  useEffect(() => {
    document.body.classList.toggle("no-scroll", filtersOpen);

    return () => {
      document.body.classList.remove("no-scroll");
    };
  }, [filtersOpen]);

  const defaultFilters = useMemo<ListingFilterValues>(
    () => ({
      type: [],
      priceFrom: priceRange[0],
      priceTo: priceRange[1],
      sizeFrom: sizeRange[0],
      sizeTo: sizeRange[1],
      bedrooms: [],
      bathrooms: [],
    }),
    [priceRange, sizeRange],
  );

  const filters = useMemo<ListingFilters>(
    () => ({
      type: parseArray(typeParam),
      priceFrom: parseOptionalNumber(priceFromParam),
      priceTo: parseOptionalNumber(priceToParam),
      sizeFrom: parseOptionalNumber(sizeFromParam),
      sizeTo: parseOptionalNumber(sizeToParam),
      bedrooms: parseArray(bedroomsParam),
      bathrooms: parseArray(bathroomsParam),
    }),
    [
      typeParam,
      priceFromParam,
      priceToParam,
      sizeFromParam,
      sizeToParam,
      bedroomsParam,
      bathroomsParam,
    ],
  );

  const appliedFormFilters: ListingFilterValues = {
    type: filters.type ?? defaultFilters.type,
    priceFrom: filters.priceFrom ?? defaultFilters.priceFrom,
    priceTo: filters.priceTo ?? defaultFilters.priceTo,
    sizeFrom: filters.sizeFrom ?? defaultFilters.sizeFrom,
    sizeTo: filters.sizeTo ?? defaultFilters.sizeTo,
    bedrooms: filters.bedrooms ?? defaultFilters.bedrooms,
    bathrooms: filters.bathrooms ?? defaultFilters.bathrooms,
  };

  const formFilters = draftFilters ?? appliedFormFilters;
  const hasUnappliedChanges =
    JSON.stringify(formFilters) !== JSON.stringify(appliedFormFilters);
  const setFormFilters = (action: SetStateAction<ListingFilterValues>) => {
    setDraftFilters((previous) => {
      const current = previous ?? appliedFormFilters;

      return typeof action === "function" ? action(current) : action;
    });
  };

  const setURL = (
    updates: Record<string, number | null | undefined | string>,
  ) => {
    setSearchParams((prev) => {
      const p = new URLSearchParams(prev);

      Object.entries(updates).forEach(([key, value]) => {
        if (value === null || value === undefined) {
          p.delete(key);
        } else {
          p.set(key, String(value));
        }
      });

      return p;
    });
  };

  const handleSubmit = () => {
    if (!rangesReady) return;

    setURL({
      page: 1,
      priceFrom:
        formFilters.priceFrom === defaultFilters.priceFrom
          ? null
          : formFilters.priceFrom,
      priceTo:
        formFilters.priceTo === defaultFilters.priceTo
          ? null
          : formFilters.priceTo,
      sizeFrom:
        formFilters.sizeFrom === defaultFilters.sizeFrom
          ? null
          : formFilters.sizeFrom,
      sizeTo:
        formFilters.sizeTo === defaultFilters.sizeTo
          ? null
          : formFilters.sizeTo,
      type: formFilters.type.join(",") || null,
      bedrooms: formFilters.bedrooms.join(",") || null,
      bathrooms: formFilters.bathrooms.join(",") || null,
    });

    setDraftFilters(null);
    setFiltersOpen(false);
    if (window.matchMedia("(min-width: 780px)").matches) {
      document.getElementById("listing-results")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  const handleClear = () => {
    setURL({
      type: null,
      priceFrom: null,
      priceTo: null,
      sizeFrom: null,
      sizeTo: null,
      bedrooms: null,
      bathrooms: null,
      page: 1,
    });

    setDraftFilters(null);
    setFiltersOpen(false);
  };

  const isDefault =
    formFilters.type.length === 0 &&
    formFilters.priceFrom === defaultFilters.priceFrom &&
    formFilters.priceTo === defaultFilters.priceTo &&
    formFilters.sizeFrom === defaultFilters.sizeFrom &&
    formFilters.sizeTo === defaultFilters.sizeTo &&
    formFilters.bedrooms.length === 0 &&
    formFilters.bathrooms.length === 0;

  const hasAppliedFilters =
    (filters.type?.length ?? 0) > 0 ||
    filters.priceFrom !== undefined ||
    filters.priceTo !== undefined ||
    filters.sizeFrom !== undefined ||
    filters.sizeTo !== undefined ||
    (filters.bedrooms?.length ?? 0) > 0 ||
    (filters.bathrooms?.length ?? 0) > 0;

  const handleFiltersOpenChange = (open: boolean) => {
    setDraftFilters(null);
    setFiltersOpen(open);
  };

  return {
    filters,
    formFilters,
    setFormFilters,
    rangesReady,
    filtersOpen,
    setFiltersOpen: handleFiltersOpenChange,
    handleSubmit,
    handleClear,
    hasAppliedFilters,
    isDefault,
    priceRange,
    sizeRange,
    searchParams,
    setURL,
    hasUnappliedChanges,
  };
}
