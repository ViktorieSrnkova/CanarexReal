import Dropdown from "./Dropdown";
import FiltersWrapper from "../Forms/FiltersWrapper";
import Button from "./Button";
import { useT } from "../../i18n";
import type { ListingFilterValues, ListingSort } from "../../types/filters";
import { Link, useLocation } from "react-router-dom";
import { useLang } from "../../hooks/i18n/useLang";
import "../../styles/components/filters.css";

import { useState } from "react";

type Props = {
  sort?: ListingSort;
  setSort?: (val: ListingSort) => void;
  formFilters: ListingFilterValues;
  setFormFilters: React.Dispatch<React.SetStateAction<ListingFilterValues>>;
  handleSubmit: () => void;
  handleClear: () => void;
  isDefault: boolean;
  priceRange: number[];
  sizeRange: number[];
  showSorting?: boolean;
  filtersOpen: boolean;
  setFiltersOpen: (open: boolean) => void;
  hasAppliedFilters: boolean;
  onIndexSearch?: (index: number) => void;
  onClearIndexSearch?: () => void;
  isIndexSearchActive?: boolean;
  searchedIndex?: number | null;
  disabled?: boolean;
  totalResults: number;
  hideSold?: boolean;
  setHideSold?: (value: boolean) => void;
  rangesReady: boolean;
  showIndexSearch?: boolean;
  hasUnappliedChanges: boolean;
};

function Filters({
  sort,
  setSort,
  formFilters,
  setFormFilters,
  filtersOpen,
  setFiltersOpen,
  handleSubmit,
  handleClear,
  isDefault,
  priceRange,
  sizeRange,
  showSorting = true,
  hasAppliedFilters,
  onIndexSearch,
  onClearIndexSearch,
  isIndexSearchActive = false,
  searchedIndex = null,
  disabled = false,
  totalResults,
  rangesReady,
  hideSold = false,
  showIndexSearch = true,
  setHideSold,
  hasUnappliedChanges = false,
}: Props) {
  const t = useT();
  const { lang } = useLang();
  const location = useLocation();

  const isMapPage = location.pathname.endsWith("/map");

  const backLink = isMapPage ? `/${lang}/listings` : `/${lang}/map`;
  const sharedFilterKeys = [
    "type",
    "priceFrom",
    "priceTo",
    "sizeFrom",
    "sizeTo",
    "bedrooms",
    "bathrooms",
  ];

  const currentParams = new URLSearchParams(location.search);
  const sharedParams = new URLSearchParams();

  sharedFilterKeys.forEach((key) => {
    const value = currentParams.get(key);

    if (value !== null) {
      sharedParams.set(key, value);
    }
  });

  const [indexError, setIndexError] = useState("");
  const backLabel = isMapPage
    ? !hasAppliedFilters && !isIndexSearchActive
      ? t("listings.moveToList")
      : t("listings.filterList")
    : !hasAppliedFilters && !isIndexSearchActive
      ? t("listings.moveToMap")
      : t("listings.filterMap");

  const SORT_OPTIONS = [
    { label: t("listings.default"), value: "default" },
    { label: t("listings.newest"), value: "newest" },
    { label: t("listings.lowestPrice"), value: "price_asc" },
    { label: t("listings.highestPrice"), value: "price_desc" },
  ] as const;
  const [indexDraft, setIndexDraft] = useState<string | null>(null);
  const indexInput = indexDraft ?? searchedIndex?.toString() ?? "";

  const submitIndexSearch = () => {
    const index = Number(indexInput);

    if (!indexInput.trim() || !Number.isInteger(index)) {
      setIndexError("Zadejte platné číslo inzerátu.");
      return;
    }

    if (index < 250000 || index > 270000) {
      setIndexError("chybně zadané ID inzerátu.");
      return;
    }

    setIndexError("");
    onIndexSearch?.(index);
    setIndexDraft(null);
  };

  return (
    <>
      <button className="filters-toggle" onClick={() => setFiltersOpen(true)}>
        {isMapPage ? t("listings.filters") : t("listings.filtersAndSort")}
        {hasAppliedFilters && (
          <span className="filters-count mobile-count">
            {"("}
            {totalResults}
            {")"}
          </span>
        )}
      </button>

      <div className={`filters ${filtersOpen ? "open" : ""}`}>
        <div className="filters-header">
          <div className="close" onClick={() => setFiltersOpen(false)}>
            ×
          </div>
        </div>
        <div className="navigation-btn pc">
          <Link
            to={{
              pathname: backLink,
              search: sharedParams.toString(),
            }}
            className="back-to"
          >
            {backLabel} →
          </Link>
        </div>

        {showSorting && sort && setSort && (
          <>
            <h2> {t("listings.sort")}</h2>

            <Dropdown
              value={sort}
              options={SORT_OPTIONS}
              onChange={(val) => (setSort(val), setFiltersOpen(false))}
            />

            <hr className="filter-hr thinner-bot" />
          </>
        )}
        {showSorting && !isMapPage && setHideSold && (
          <label className="checkbox-option">
            <input
              type="checkbox"
              checked={hideSold}
              onChange={(e) => (
                setHideSold(e.target.checked),
                setFiltersOpen(false)
              )}
            />
            <span>{t("listings.hideSold")}</span>
          </label>
        )}
        {showIndexSearch && (
          <>
            <hr className="filter-hr thinner-top" />
            <div className="index-search-wrapper">
              <h2> {t("listings.searchByIndex")}</h2>

              <div className="index-search">
                <input
                  id="search-index"
                  type="number"
                  placeholder="ID"
                  value={indexInput}
                  onChange={(e) => {
                    setIndexDraft(e.target.value);
                    setIndexError("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      submitIndexSearch();
                    }
                  }}
                />
                <Button
                  onClick={submitIndexSearch}
                  className="search-btn-filters"
                >
                  ⌕
                </Button>
                {isIndexSearchActive && (
                  <Button
                    onClick={() => {
                      onClearIndexSearch?.();
                      setIndexDraft(null);
                      setIndexError("");
                    }}
                    variant="danger"
                    className="search-btn-filters"
                  >
                    X
                  </Button>
                )}
              </div>
              {indexError && <p className="index-search-error">{indexError}</p>}
            </div>
            <hr className="filter-hr" />
          </>
        )}
        <div className="filters-title-row">
          <h2>{t("listings.filter")}</h2>
          <span className="filters-count">
            {"("}
            {totalResults}
            {")"}
          </span>
        </div>
        <fieldset disabled={disabled} className="filters-disabled">
          {rangesReady ? (
            <FiltersWrapper
              value={formFilters}
              onChange={setFormFilters}
              priceRange={priceRange}
              sizeRange={sizeRange}
            />
          ) : (
            <div className="map-page-loader">
              <span className="spinner" />
            </div>
          )}
        </fieldset>
        {hasUnappliedChanges && (
          <p className="filter-warning">{t("listings.unconfirmed")}</p>
        )}
        <div className="button-wrapper">
          <Button onClick={handleSubmit} disabled={disabled}>
            {t("listings.submit")}
          </Button>

          {(!isDefault || hasAppliedFilters) && (
            <Button
              onClick={handleClear}
              variant="danger"
              disabled={disabled || !rangesReady}
            >
              {t("listings.clear")}
            </Button>
          )}
        </div>
      </div>
    </>
  );
}

export default Filters;
