import { useEffect, useLayoutEffect, useState } from "react";
import { useListingFilters } from "./useListingFilters";
import { useLang } from "./i18n/useLang";
import { LANGUAGE_TO_ID } from "../types/general";
import { useAuth } from "../Auth/authStore";

import type { ListingThumbnail } from "../types/rawApi";
import type { ListingSort } from "../types/filters";

import { getListingsThumbs, getListingByThumb } from "../api/listings";

import { addFavorite, removeFavorite } from "../api/favorites";

export function useListings() {
  const filterState = useListingFilters();

  const { filters, searchParams, setURL, setFiltersOpen, hasUnappliedChanges } =
    filterState;

  const { lang } = useLang();
  const { user } = useAuth();

  const langId = LANGUAGE_TO_ID[lang];

  const limit = 6;

  const [listings, setListings] = useState<ListingThumbnail[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const page = Number(searchParams.get("page") || 1);
  const sort = (searchParams.get("sort") as ListingSort) || "default";
  const hideSold = searchParams.get("hideSold") === "true";

  const indexParam = searchParams.get("index");

  const searchedIndex = indexParam ? Number(indexParam) : null;

  const isIndexSearchActive =
    searchedIndex !== null &&
    Number.isInteger(searchedIndex) &&
    searchedIndex >= 250000 &&
    searchedIndex <= 270000;

  const totalPages = Math.ceil(total / limit);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);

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
          page,
          limit,
          filters,
          sort,
          ...(hideSold ? { hideSold: true } : {}),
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
    page,
    langId,
    filters,
    sort,
    hideSold,
    user,
    searchedIndex,
    isIndexSearchActive,
  ]);

  const setPage = (p: number) => {
    setURL({ page: p });
  };

  const setSort = (val: ListingSort) => {
    setURL({
      sort: val === "default" ? null : val,
      page: 1,
    });
  };

  const setHideSold = (value: boolean) => {
    setURL({
      hideSold: value ? "true" : null,
      page: 1,
    });
  };

  const handleIndexSearch = (index: number) => {
    setURL({
      index,
      page: 1,
      selected: null,
    });

    setFiltersOpen(false);
  };

  const clearIndexSearch = () => {
    setURL({
      index: null,
      selected: null,
      page: 1,
    });

    setFiltersOpen(false);
  };

  async function toggleFavoriteApi(id: number, isFavorite: boolean) {
    if (isFavorite) {
      await removeFavorite(id);
    } else {
      await addFavorite(id);
    }
  }

  return {
    ...filterState,
    listings,
    setListings,
    total,
    totalPages,
    page,
    sort,
    setPage,
    setSort,
    hideSold,
    setHideSold,
    handleIndexSearch,
    clearIndexSearch,
    searchedIndex,
    isIndexSearchActive,
    toggleFavoriteApi,
    lang,
    isLoading,
    hasUnappliedChanges,
  };
}
