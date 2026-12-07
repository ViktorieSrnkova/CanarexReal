export type ListingFilters = {
  type?: number[];
  priceFrom?: number;
  priceTo?: number;
  sizeFrom?: number;
  sizeTo?: number;
  bedrooms?: number[];
  bathrooms?: number[];
};
export type ListingSort = "newest" | "price_asc" | "price_desc" | "default";
export type ListingFilterValues = Required<ListingFilters>;
