import { useEffect, useState } from "react";
import { useListingFilters } from "./useListingFilters";
import { useLang } from "./i18n/useLang";
import { LANGUAGE_TO_ID } from "../types/general";
import { useAuth } from "../Auth/authStore";

import type { MapListing, ListingThumbnail } from "../types/rawApi";

import { getMapListings, getListingByThumb } from "../api/listings";

import { addFavorite, removeFavorite } from "../api/favorites";
import type { SetStateAction } from "react";

export function useMapListings() {
  const filterState = useListingFilters();

  const { filters, searchParams, setURL, hasUnappliedChanges } = filterState;

  const { lang } = useLang();
  const { user } = useAuth();

  const langId = LANGUAGE_TO_ID[lang];

  const [mapData, setMapData] = useState<MapListing[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  type SelectedResult = {
    index: number;
    langId: number;
    user: typeof user;
    listing: ListingThumbnail | null;
  };

  const [selectedResult, setSelectedResult] = useState<SelectedResult | null>(
    null,
  );
  const selectedParam = Number(searchParams.get("selected"));

  const selectedIdFromUrl =
    Number.isSafeInteger(selectedParam) && selectedParam > 0
      ? selectedParam
      : null;

  // Načítání všech markerů
  useEffect(() => {
    let cancelled = false;

    async function loadMap() {
      setIsLoading(true);

      try {
        const response = await getMapListings(langId, filters);

        if (cancelled) return;

        setMapData(response.mapData);
        setTotal(response.total);
      } catch (err) {
        if (cancelled) return;

        console.error(err);
        setMapData([]);
        setTotal(0);
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadMap();

    return () => {
      cancelled = true;
    };
  }, [langId, filters]);

  const selectedIndex =
    !isLoading && mapData.some((item) => item.index === selectedIdFromUrl)
      ? selectedIdFromUrl
      : null;
  const isCurrentResult =
    selectedResult !== null &&
    selectedResult.index === selectedIndex &&
    selectedResult.langId === langId &&
    selectedResult.user === user;

  const selected = isCurrentResult ? selectedResult.listing : null;

  const isSelectedLoading = selectedIndex !== null && !isCurrentResult;
  useEffect(() => {
    if (selectedIndex === null) return;

    let cancelled = false;

    async function loadSelected(index: number) {
      try {
        const listing = await getListingByThumb({ index }, langId);

        if (cancelled) return;

        setSelectedResult({
          index,
          langId,
          user,
          listing,
        });
      } catch (err) {
        if (cancelled) return;

        console.error(err);

        setSelectedResult({
          index,
          langId,
          user,
          listing: null,
        });
      }
    }

    void loadSelected(selectedIndex);

    return () => {
      cancelled = true;
    };
  }, [selectedIndex, langId, user]);

  const selectMarker = (index: number) => {
    setURL({ selected: index });
  };

  const clearSelected = () => {
    setURL({ selected: null });
  };

  async function toggleFavoriteApi(id: number, isFavorite: boolean) {
    if (isFavorite) {
      await removeFavorite(id);
    } else {
      await addFavorite(id);
    }
  }
  const setSelected = (action: SetStateAction<ListingThumbnail | null>) => {
    setSelectedResult((previous) => {
      if (
        !previous ||
        previous.index !== selectedIndex ||
        previous.langId !== langId ||
        previous.user !== user
      ) {
        return previous;
      }

      return {
        ...previous,
        listing:
          typeof action === "function" ? action(previous.listing) : action,
      };
    });
  };

  return {
    ...filterState,
    mapData,
    total,
    isLoading,
    selected,
    setSelected,
    selectedIdFromUrl: selectedIndex,
    isSelectedLoading,
    selectMarker,
    clearSelected,
    toggleFavoriteApi,
    lang,
    hasUnappliedChanges,
  };
}
