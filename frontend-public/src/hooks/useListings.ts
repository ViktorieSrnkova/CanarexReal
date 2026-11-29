import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useLang } from "./i18n/useLang";
import { LANGUAGE_TO_ID } from "../types/general";
import { useRanges } from "../RangesContext";
import type { ListingThumbnail } from "../types/rawApi";
import type {
  ListingFilters,
  ListingFilterValues,
  ListingSort,
} from "../types/filters";
import { getListingsThumbs, getListingByThumb } from "../api/listings";
import { addFavorite, removeFavorite } from "../api/favorites";
import { useAuth } from "../Auth/authStore";
import type { SetStateAction } from "react";

type Props = {
  paginated?: boolean;
};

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
export function useListings({ paginated = true }: Props) {
  const ranges = useRanges();
  const { lang } = useLang();
  const { user } = useAuth();
  const langId = LANGUAGE_TO_ID[lang];
  const [isLoading, setIsLoading] = useState(true);

  const [searchParams, setSearchParams] = useSearchParams();

  const limit = paginated ? 6 : 9999;

  const [listings, setListings] = useState<ListingThumbnail[]>([]);
  const [total, setTotal] = useState(0);

  const rangesReady = ranges !== null;
  const priceRange = ranges?.price ?? FALLBACK_RANGE;
  const sizeRange = ranges?.size ?? FALLBACK_RANGE;

  const handleIndexSearch = (index: number) => {
    setURL({ index, page: 1, selected: index });
    handleFiltersOpenChange(false);
  };

  const clearIndexSearch = () => {
    setURL({ index: null, selected: null, page: 1 });
    handleFiltersOpenChange(false);
  };

  const page = Number(searchParams.get("page") || 1);
  const sort = (searchParams.get("sort") as ListingSort) || "date";
  const hideSold = searchParams.get("hideSold") === "true";
  const indexParam = searchParams.get("index");
  const typeParam = searchParams.get("type");
  const priceFromParam = searchParams.get("priceFrom");
  const priceToParam = searchParams.get("priceTo");
  const sizeFromParam = searchParams.get("sizeFrom");
  const sizeToParam = searchParams.get("sizeTo");
  const bedroomsParam = searchParams.get("bedrooms");
  const bathroomsParam = searchParams.get("bathrooms");

  const searchedIndex = indexParam ? Number(indexParam) : null;
  const isIndexSearchActive =
    searchedIndex !== null &&
    Number.isInteger(searchedIndex) &&
    searchedIndex >= 250000 &&
    searchedIndex <= 270000;

  const [filtersOpen, setFiltersOpen] = useState(false);

  const totalPages = Math.ceil(total / limit);
  const paged = paginated ? page : 1;

  useEffect(() => {
    document.body.classList.toggle("no-scroll", filtersOpen);
    return () => {
      document.body.classList.remove("no-scroll");
    };
  }, [filtersOpen]);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);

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
  const [draftFilters, setDraftFilters] = useState<ListingFilterValues | null>(
    null,
  );

  const formFilters = draftFilters ?? appliedFormFilters;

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
        if (value === null || value === undefined) p.delete(key);
        else p.set(key, String(value));
      });

      return p;
    });
  };

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setIsLoading(true);

      try {
        if (isIndexSearchActive && searchedIndex !== null) {
          const listing = await getListingByThumb(
            { index: searchedIndex },
            langId,
          );
          if (cancelled) return;

          setListings([listing]);
          setTotal(1);
          return;
        }

        const { thumbnails, total } = await getListingsThumbs(langId, {
          page: paged,
          limit,
          filters,
          sort,
          ...(paginated && hideSold ? { hideSold: true } : {}),
        });
        if (cancelled) return;

        setListings(thumbnails);
        setTotal(total);
      } catch (err) {
        if (cancelled) return;
        console.error(err);
        setListings([]);
        setTotal(0);
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [
    paged,
    langId,
    filters,
    sort,
    hideSold,
    user,
    searchedIndex,
    isIndexSearchActive,
    limit,
    paginated,
  ]);

  const setPage = (p: number) => {
    setURL({ page: p });
  };

  const setSort = (val: ListingSort) => {
    setURL({ sort: val, page: 1 });
  };

  const setHideSold = (value: boolean) => {
    setURL({
      hideSold: value ? "true" : null,
      page: 1,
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

  async function toggleFavoriteApi(id: number, isFavorite: boolean) {
    if (isFavorite) {
      await removeFavorite(id);
    } else {
      await addFavorite(id);
    }
  }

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
    listings,
    total,
    totalPages,
    page,
    sort,
    toggleFavoriteApi,
    formFilters,
    setFormFilters,
    rangesReady,
    filtersOpen,
    setFiltersOpen: handleFiltersOpenChange,
    setListings,
    handleSubmit,
    handleClear,
    hasAppliedFilters,
    setPage,
    setSort,
    handleIndexSearch,
    isDefault,
    searchedIndex,
    clearIndexSearch,
    priceRange,
    sizeRange,
    isIndexSearchActive,
    lang,
    isLoading,
    hideSold,
    setHideSold,
  };
}
