export type ListingFilters = {
  type?: number[];
  priceFrom?: number;
  priceTo?: number;
  sizeFrom?: number;
  sizeTo?: number;
  bedrooms?: number[];
  bathrooms?: number[];
};
export type ListingSort = "date" | "price_asc" | "price_desc";
export type ListingFilterValues = Required<ListingFilters>;
