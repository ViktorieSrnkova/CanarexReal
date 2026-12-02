import type { ListingFilters, ListingSort } from "../types/filters";
import type { FxRates } from "../types/general";
import type {
  ListingDetailResponse,
  ListingsThumbResponse,
  ListingThumbnail,
  MapResponse,
} from "../types/rawApi";
import { api } from "./axios";

const getFilterParams = (filters?: ListingFilters) => ({
  type: filters?.type,
  priceFrom: filters?.priceFrom,
  priceTo: filters?.priceTo,
  sizeFrom: filters?.sizeFrom,
  sizeTo: filters?.sizeTo,
  bedrooms: filters?.bedrooms,
  bathrooms: filters?.bathrooms,
});

export const getListingsThumbsHome = async (
  langId: number,
): Promise<ListingThumbnail[]> => {
  const { data } = await api.get("/listings/home", {
    headers: {
      "x-lang-id": langId,
    },
  });
  return data.thumbnails;
};
export const getRanges = async () => {
  const { data } = await api.get("/listings/ranges");
  return data;
};

export type GetListingsParams = {
  page?: number;
  limit?: number;
  filters?: ListingFilters;
  sort?: ListingSort;
  hideSold?: boolean;
};

export const getListingsThumbs = async (
  langId: number,
  params?: GetListingsParams,
): Promise<ListingsThumbResponse> => {
  const { filters, sort, ...pagination } = params ?? {};
  const requestParams = {
    ...pagination,
    ...getFilterParams(filters),
    sort,
  };

  const { data } = await api.get("/listings", {
    params: requestParams,
    headers: {
      "x-lang-id": langId,
    },
  });

  return data;
};

type ListingThumbQuery =
  | { id: number; index?: never }
  | { index: number; id?: never };

export const getListingByThumb = async (
  params: ListingThumbQuery,
  langId: number,
): Promise<ListingThumbnail> => {
  const { data } = await api.get("/listings/thumb", {
    params,
    headers: {
      "x-lang-id": langId,
    },
  });

  return data.thumb;
};

export const getSimilarListings = async (
  index: number | string,
  langId: number,
): Promise<ListingThumbnail[]> => {
  const { data } = await api.get(`/listings/${index}/similar`, {
    headers: {
      "x-lang-id": langId,
    },
  });

  return data.similar;
};

export const getFxRates = async (): Promise<FxRates> => {
  const res = await api.get("/listings/fx-rates");
  return res.data;
};

export const getListingDetail = async (
  index: number | string,
  langId: number,
): Promise<ListingDetailResponse> => {
  const { data } = await api.get(`/listings/${index}`, {
    headers: {
      "x-lang-id": langId,
    },
  });

  return data.listing;
};

export const getMapListings = async (
  langId: number,
  filters?: ListingFilters,
): Promise<MapResponse> => {
  const { data } = await api.get<MapResponse>("/listings/map", {
    params: getFilterParams(filters),
    headers: {
      "x-lang-id": langId,
    },
  });

  return data;
};
