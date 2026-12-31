import { lazy, Suspense, useMemo, useRef } from "react";
import { useT } from "../i18n";
import Button from "../components/General/Button";
import NoFilters from "../components/Listing/NoFilters";
import { useNavigate } from "react-router-dom";
import { useMapListings } from "../hooks/useMapListings";
import Filters from "../components/General/Filters";
import Card from "../components/Listing/Card";
import "../styles/pages/listings.css";
import toast from "react-hot-toast";
import { useAuth } from "../Auth/authStore";
import NoResults from "../components/Listing/NoMapListings";
import ToggleFilters from "../components/Listing/ToggleFilters";
import { getMediaUrl } from "../utils/mediaUrls";

const SearchMap = lazy(() => import("../components/Listing/SearchMap"));

function Map() {
  const t = useT();
  const navigate = useNavigate();
  const { user } = useAuth();

  const {
    mapData,
    selected,
    setSelected,
    selectedIdFromUrl,
    selectMarker,
    clearSelected,
    searchParams,
    setURL,
    lang,
    formFilters,
    setFormFilters,
    handleSubmit,
    handleClear,
    isDefault,
    priceRange,
    sizeRange,
    filtersOpen,
    setFiltersOpen,
    toggleFavoriteApi,
    isLoading,
    isSelectedLoading,
    hasAppliedFilters,
    total,
    rangesReady,
    hasUnappliedChanges,
  } = useMapListings();

  const hasAutoScrolled = useRef(false);

  const center: [number, number] = [
    Number(searchParams.get("lat") || 28.2),
    Number(searchParams.get("lng") || -16.65),
  ];

  const zoom = Number(searchParams.get("z") || 10);

  const handleMapMove = (center: L.LatLng, zoom: number) => {
    setURL({
      lat: center.lat,
      lng: center.lng,
      z: zoom,
    });
  };

  const markers = useMemo(
    () =>
      mapData.map((listing) => ({
        index: listing.index,
        price: listing.cena_v_eur,
        position: listing.coordinates,
      })),
    [mapData],
  );

  const handleMarkerClick = (index: number) => {
    if (window.innerWidth <= 780 && !hasAutoScrolled.current) {
      const mapElement = document.getElementById("map-anchor");

      if (mapElement) {
        const headerHeight =
          document.querySelector("header")?.getBoundingClientRect().height ?? 0;

        const top =
          mapElement.getBoundingClientRect().top +
          window.scrollY -
          headerHeight -
          parseFloat(getComputedStyle(document.documentElement).fontSize);

        window.scrollTo({
          top,
          behavior: "smooth",
        });

        hasAutoScrolled.current = true;
      }
    }

    selectMarker(index);
  };

  const closePanel = () => {
    clearSelected();
  };

  const handleToggleFavorite = async (id: number, isFavorite: boolean) => {
    if (!user) {
      toast.error(t("favorites.loginNeeded"));
      return;
    }

    setSelected((prev) =>
      prev?.id === id ? { ...prev, is_favorite: !isFavorite } : prev,
    );

    try {
      await toggleFavoriteApi(id, isFavorite);

      toast.success(isFavorite ? t("favorites.removed") : t("favorites.added"));
    } catch {
      setSelected((prev) =>
        prev?.id === id ? { ...prev, is_favorite: isFavorite } : prev,
      );

      toast.error(t("favorites.serverFailed"));
    }
  };

  if (!rangesReady || isLoading) {
    return (
      <div className="map-page-loader">
        <span className="spinner" />
      </div>
    );
  }

  return (
    <>
      <section>
        <div className="map wrap">
          <div className="listings-wrapper">
            <div className="buttons-pc">
              <ToggleFilters
                hasAppliedFilters={hasAppliedFilters}
                isIndexSearchActive={false}
              />

              <Filters
                showSorting={false}
                showIndexSearch={false}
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
                rangesReady={rangesReady}
                hasUnappliedChanges={hasUnappliedChanges}
              />
            </div>

            <div className="listings">
              <div className="mobile-wrapper">
                <div className="wrap title-wrap ">
                  <p className="eyebrow">{t("listings.mapSubtitle")}</p>

                  <h2>{t("listings.map")}</h2>
                </div>

                <div className="mobile filter-btns-toggle">
                  <ToggleFilters
                    hasAppliedFilters={hasAppliedFilters}
                    isIndexSearchActive={false}
                  />

                  <Filters
                    showSorting={false}
                    showIndexSearch={false}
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
                    rangesReady={rangesReady}
                    hasUnappliedChanges={hasUnappliedChanges}
                  />
                </div>
              </div>

              <div className="map-wrapper-listing" id="map-anchor">
                {mapData.length === 0 ? (
                  hasAppliedFilters ? (
                    <NoFilters />
                  ) : (
                    <NoResults />
                  )
                ) : (
                  <>
                    <Suspense
                      fallback={
                        <div
                          className="skeleton skeleton-map"
                          style={{
                            width: "100%",
                            height: "100%",
                          }}
                        />
                      }
                    >
                      <SearchMap
                        markers={markers}
                        selectedId={selectedIdFromUrl}
                        onMarkerClick={handleMarkerClick}
                        center={center}
                        zoom={zoom}
                        onMapMove={handleMapMove}
                      />
                    </Suspense>

                    {selectedIdFromUrl !== null &&
                      (selected || isSelectedLoading) && (
                        <div className="result">
                          <div
                            className="result-close"
                            onClick={(e) => {
                              e.stopPropagation();
                              closePanel();
                            }}
                          >
                            ×
                          </div>

                          {isSelectedLoading ? (
                            <div className="map-page-loader">
                              <span className="spinner" />
                            </div>
                          ) : selected ? (
                            <>
                              <Card
                                favorited={selected.is_favorite}
                                onToggleFavorite={() =>
                                  handleToggleFavorite(
                                    selected.id,
                                    selected.is_favorite,
                                  )
                                }
                                index={selected.index}
                                titulek={
                                  selected.inzeraty_preklady[0]?.titulek ?? ""
                                }
                                lokace={selected.adresy?.lokace ?? ""}
                                typ={
                                  selected.typy_nemovitosti
                                    ?.typy_nemovitosti_preklady[0]?.nazev ?? ""
                                }
                                status={
                                  selected.statusy?.statusy_preklady[0]
                                    ?.nazev ?? ""
                                }
                                cena_v_eur={selected.cena_v_eur}
                                loznice={selected.loznice}
                                koupelny={selected.koupelny}
                                velikost={selected.velikost}
                                obrazekId={selected.obrazky[0]?.id ?? 0}
                                obrazekUrl={
                                  selected.obrazky[0]
                                    ? getMediaUrl(selected.obrazky[0])
                                    : undefined
                                }
                                alt={
                                  selected.obrazky[0]?.obrazky_preklady[0]
                                    ?.alt_text ?? ""
                                }
                                status_id={selected.statusy_id}
                              />

                              <Button
                                onClick={() =>
                                  navigate(
                                    `/${lang}/listings/${selected.index}`,
                                  )
                                }
                              >
                                {t("listings.goTo")}
                              </Button>
                            </>
                          ) : null}
                        </div>
                      )}
                  </>
                )}
              </div>

              <div className="result-box">
                {selectedIdFromUrl !== null &&
                  (selected || isSelectedLoading) && (
                    <div className="result mobile">
                      {isSelectedLoading ? (
                        <div className="map-page-loader">
                          <span className="spinner" />
                        </div>
                      ) : selected ? (
                        <Card
                          favorited={selected.is_favorite}
                          onToggleFavorite={() =>
                            handleToggleFavorite(
                              selected.id,
                              selected.is_favorite,
                            )
                          }
                          index={selected.index}
                          titulek={selected.inzeraty_preklady[0]?.titulek ?? ""}
                          lokace={selected.adresy?.lokace ?? ""}
                          typ={
                            selected.typy_nemovitosti
                              ?.typy_nemovitosti_preklady[0]?.nazev ?? ""
                          }
                          status={
                            selected.statusy?.statusy_preklady[0]?.nazev ?? ""
                          }
                          cena_v_eur={selected.cena_v_eur}
                          loznice={selected.loznice}
                          koupelny={selected.koupelny}
                          velikost={selected.velikost}
                          obrazekId={selected.obrazky[0]?.id ?? 0}
                          obrazekUrl={
                            selected.obrazky[0]
                              ? getMediaUrl(selected.obrazky[0])
                              : undefined
                          }
                          alt={
                            selected.obrazky[0]?.obrazky_preklady[0]
                              ?.alt_text ?? ""
                          }
                          status_id={selected.statusy_id}
                        />
                      ) : null}
                    </div>
                  )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default Map;
