import Card from "../components/Listing/Card";
import "../styles/pages/listings.css";
import Pagination from "../components/General/Pagination";
import { useT } from "../i18n";
import CardSkeleton from "../components/Listing/SkeletonCard";
import { useListings } from "../hooks/useListings";
import Filters from "../components/General/Filters";
import { useMemo } from "react";
import { useAuth } from "../Auth/authStore";
import toast from "react-hot-toast";
import useImagePreloader from "../hooks/useImagePreloader";
import ToggleFilters from "../components/Listing/ToggleFilters";
import NoFilters from "../components/Listing/NoFilters";
import { getMediaUrl } from "../utils/mediaUrls";

function Listings() {
  const t = useT();

  const {
    listings,
    totalPages,
    page,
    sort,
    setSort,
    setPage,
    formFilters,
    setFormFilters,
    handleSubmit,
    handleClear,
    isDefault,
    priceRange,
    sizeRange,
    rangesReady,
    filtersOpen,
    setFiltersOpen,
    toggleFavoriteApi,
    setListings,
    isLoading,
    hasAppliedFilters,
    handleIndexSearch,
    clearIndexSearch,
    isIndexSearchActive,
    searchedIndex,
    total,
    hideSold,
    setHideSold,
  } = useListings({
    paginated: true,
  });
  const { user } = useAuth();
  const imageUrls = useMemo(() => {
    return listings.slice(0, 2).flatMap((listing) => {
      const image = listing.obrazky?.[0];

      if (!image || image.mime_typ?.startsWith("video/")) {
        return [];
      }

      return [getMediaUrl(image)];
    });
  }, [listings]);

  useImagePreloader(imageUrls);

  const handleToggleFavorite = async (id: number, isFavorite: boolean) => {
    if (!user) {
      toast.error(t("favorites.loginNeeded"));
      return;
    }

    setListings((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, is_favorite: !isFavorite } : item,
      ),
    );

    try {
      await toggleFavoriteApi(id, isFavorite);
      toast.success(isFavorite ? t("favorites.removed") : t("favorites.added"));
    } catch {
      setListings((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, is_favorite: isFavorite } : item,
        ),
      );
      toast.error(t("favorites.serverFailed"));
    }
  };

  return (
    <>
      <section>
        <div className="wrap">
          <div className="listings-wrapper">
            <div className="buttons-pc">
              <ToggleFilters
                hasAppliedFilters={hasAppliedFilters}
                isIndexSearchActive={isIndexSearchActive}
              />

              <Filters
                onIndexSearch={handleIndexSearch}
                onClearIndexSearch={clearIndexSearch}
                isIndexSearchActive={isIndexSearchActive}
                searchedIndex={searchedIndex}
                disabled={isIndexSearchActive}
                sort={sort}
                setSort={setSort}
                formFilters={formFilters}
                setFormFilters={setFormFilters}
                handleSubmit={handleSubmit}
                handleClear={handleClear}
                isDefault={isDefault}
                priceRange={priceRange}
                sizeRange={sizeRange}
                filtersOpen={filtersOpen}
                setFiltersOpen={setFiltersOpen}
                hasAppliedFilters={hasAppliedFilters}
                totalResults={total}
                hideSold={hideSold}
                setHideSold={setHideSold}
                rangesReady={rangesReady}
              />
            </div>
            <div className="listings">
              <div className="wrap title-wrap">
                <p className="eyebrow">{t("listings.listSubtitle")}</p>
                <h2>{t("listings.list")}</h2>
              </div>
              <div className="mobile filter-btns-toggle">
                <ToggleFilters
                  hasAppliedFilters={hasAppliedFilters}
                  isIndexSearchActive={isIndexSearchActive}
                />

                <Filters
                  onIndexSearch={handleIndexSearch}
                  onClearIndexSearch={clearIndexSearch}
                  isIndexSearchActive={isIndexSearchActive}
                  searchedIndex={searchedIndex}
                  disabled={isIndexSearchActive}
                  sort={sort}
                  setSort={setSort}
                  formFilters={formFilters}
                  setFormFilters={setFormFilters}
                  handleSubmit={handleSubmit}
                  handleClear={handleClear}
                  isDefault={isDefault}
                  priceRange={priceRange}
                  sizeRange={sizeRange}
                  filtersOpen={filtersOpen}
                  setFiltersOpen={setFiltersOpen}
                  hasAppliedFilters={hasAppliedFilters}
                  totalResults={total}
                  hideSold={hideSold}
                  setHideSold={setHideSold}
                  rangesReady={rangesReady}
                />
              </div>

              <div className={`hp-cards-wrapper ${isLoading ? "loading" : ""}`}>
                {isLoading &&
                  Array.from({ length: 6 }).map((_, i) => (
                    <CardSkeleton key={i} />
                  ))}
                {listings.length === 0 && !isLoading && <NoFilters />}

                {!isLoading &&
                  listings.map((listing, i) => (
                    <Card
                      key={listing.index}
                      fetchpriority={i < 2}
                      favorited={listing.is_favorite}
                      onToggleFavorite={() =>
                        handleToggleFavorite(listing.id, listing.is_favorite)
                      }
                      status={listing.statusy?.statusy_preklady[0]?.nazev ?? ""}
                      status_id={listing.statusy_id}
                      {...{
                        index: listing.index,
                        titulek: listing.inzeraty_preklady[0]?.titulek ?? "",
                        lokace: listing.adresy?.lokace ?? "",
                        typ:
                          listing.typy_nemovitosti?.typy_nemovitosti_preklady[0]
                            ?.nazev ?? "",
                        cena_v_eur: listing.cena_v_eur,
                        loznice: listing.loznice,
                        koupelny: listing.koupelny,
                        velikost: listing.velikost,
                        obrazekId: listing.obrazky[0]?.id ?? 0,
                        obrazekUrl: listing.obrazky[0]
                          ? getMediaUrl(listing.obrazky[0])
                          : undefined,
                        alt:
                          listing.obrazky[0]?.obrazky_preklady[0]?.alt_text ??
                          "",
                      }}
                    />
                  ))}
              </div>

              <Pagination
                page={page}
                totalPages={totalPages}
                onChange={setPage}
                loading={listings.length === 0}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default Listings;
