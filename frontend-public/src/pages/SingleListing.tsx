import BaseForm from "../components/Forms/BaseForm";
import Card from "../components/Listing/Card";
import { useT, type Lang } from "../i18n";
import { useParams, useLocation } from "react-router-dom";
import {
  useEffect,
  useMemo,
  useState,
  lazy,
  Suspense,
  useLayoutEffect,
} from "react";
import type { ListingDetailResponse, ListingThumbnail } from "../types/rawApi";
import { getListingDetail, getSimilarListings } from "../api/listings";
import { useLang } from "../hooks/i18n/useLang";
import { LANGUAGE_TO_ID } from "../types/general";
import { ListingUnavailable } from "../components/Errors/ListingUnavailable";
import Carrousel from "../components/Listing/Carrousel";
import Pictograms from "../components/Listing/Pictograms";
import {
  formatMoneyCZK,
  formatMoneyEUR,
  formatMoneyGBP,
} from "../utils/formatting";
import "../styles/pages/singlelisting.css";
import { useFx } from "../FxContext";
import Tooltip from "../components/General/Tooltip";
import ListingGallery from "../components/Listing/Gallery";
const Map = lazy(() => import("../components/General/Map"));
import { ExpandableDescription } from "../components/Listing/ExpandableDescription";
import GallerySkeleton from "../components/Listing/GallerySkeleton";
import Favorite from "../components/General/Favorite";
import { useListings } from "../hooks/useListings";
import { useAuth } from "../Auth/authStore";
import toast from "react-hot-toast";
import Reviews from "../components/Reviews/Reviews";
import useImagePreloader from "../hooks/useImagePreloader";
import ContentRenderer from "../components/Editor/ContentRenderer";
import { getMediaUrl } from "../utils/mediaUrls";
import axios from "axios";
import ListingNotFound from "../components/Errors/ListingNotFound";
import { parsePublicId } from "../utils/parsePublicId";
import RequestFailed from "../components/Errors/RequestFailed";

function SingleListing() {
  const t = useT();
  const location = useLocation();
  const rates = useFx();
  const { index } = useParams();
  const { lang } = useLang();
  const langId = LANGUAGE_TO_ID[lang];
  const [detail, setDetail] = useState<ListingDetailResponse | null>(null);
  const [similar, setSimilar] = useState<ListingThumbnail[]>([]);
  const [loadingSimilar, setLoadingSimilar] = useState(false);
  const [hoveredIcon, setHoveredIcon] = useState<"like" | "copy" | null>(null);
  const [copied, setCopied] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const { toggleFavoriteApi } = useListings();
  const { user } = useAuth();
  type ListingError = "not-found" | "translation-not-found" | "request-failed";

  const [listingError, setListingError] = useState<ListingError | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setDetail(null);
      setListingError(null);

      const parsedIndex = parsePublicId(index);

      if (parsedIndex === null) {
        setListingError("not-found");
        return;
      }

      try {
        const data = await getListingDetail(parsedIndex, langId);

        if (!cancelled) {
          setDetail(data);
        }
      } catch (err) {
        if (cancelled) return;

        if (axios.isAxiosError(err) && err.response?.status === 404) {
          const code = err.response.data?.code;

          setListingError(
            code === "LISTING_TRANSLATION_NOT_FOUND"
              ? "translation-not-found"
              : "not-found",
          );
        } else {
          console.error("Listing detail error:", err);
          setListingError("request-failed");
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [langId, user, index]);
  useLayoutEffect(() => {
    if (location.hash !== "#map-scroll" || !detail) return;

    const el = document.getElementById("map-scroll");
    if (!el) return;

    el.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, [location.hash, detail]);

  useEffect(() => {
    if (!detail) return;

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsFavorite(!!detail.is_favorite);
  }, [detail]);

  const handleToggle = async () => {
    if (!user) {
      toast.error(t("favorites.loginNeeded"));
      return;
    }
    if (!detail) return;

    const prev = isFavorite;
    setIsFavorite(!prev);

    try {
      await toggleFavoriteApi(detail.id, prev);
      toast.success(prev ? t("favorites.removed") : t("favorites.added"));
    } catch {
      setIsFavorite(prev);
      toast.error(t("favorites.serverFailed"));
    }
  };
  const price = useMemo(() => {
    if (!detail) return null;
    if (!rates) return detail.cena_v_eur;

    if (langId === 2) return detail.cena_v_eur * rates.CZK;
    if (langId === 1) return detail.cena_v_eur * rates.GBP;

    return null;
  }, [detail, rates, langId]);

  useEffect(() => {
    let cancelled = false;

    const loadSimilar = async () => {
      setSimilar([]);

      if (!detail?.index) {
        setLoadingSimilar(false);
        return;
      }

      setLoadingSimilar(true);

      try {
        const data = await getSimilarListings(detail.index, langId);

        if (!cancelled) {
          setSimilar(data);
        }
      } catch (err) {
        if (!cancelled) {
          console.error(err);
        }
      } finally {
        if (!cancelled) {
          setLoadingSimilar(false);
        }
      }
    };

    void loadSimilar();

    return () => {
      cancelled = true;
    };
  }, [detail?.index, langId, user]);

  const imageUrls = useMemo(() => {
    return (detail?.obrazky ?? [])
      .filter((img) => !img.mime_typ?.startsWith("video/"))
      .slice(0, 2)
      .map(getMediaUrl);
  }, [detail]);

  useImagePreloader(imageUrls);

  if (listingError === "not-found") {
    return <ListingNotFound />;
  }

  if (listingError === "translation-not-found") {
    return <ListingUnavailable />;
  }

  if (listingError === "request-failed") {
    return <RequestFailed />;
  }

  if (!detail) {
    return (
      <>
        <section className="hero-listing">
          <div className="wrap">
            <div className="listing-hero skeleton-wrapper">
              <div className="null-row">
                <div className="property-type">
                  <div className="skeleton skeleton-property-type" />
                </div>

                <div className="listing-hero-icons pc">
                  <div className="skeleton skeleton-action-icon" />
                  <div className="skeleton skeleton-action-icon" />
                </div>
              </div>

              <div className="first-row">
                <div className="skeleton skeleton-listing-title" />

                <div className="prices pc">
                  <div className="skeleton skeleton-price-main" />
                  <div className="skeleton skeleton-price-secondary" />
                </div>
              </div>

              <div className="second-row mobile">
                <div className="prices mobile">
                  <div className="skeleton skeleton-price-main" />
                  <div className="skeleton skeleton-price-secondary" />
                </div>

                <div className="single-icons-mobile">
                  <div className="skeleton skeleton-action-icon" />
                  <div className="skeleton skeleton-action-icon" />
                </div>
              </div>
            </div>

            <GallerySkeleton />

            <div className="pictograms gray">
              <div className="pict">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div className="pictogram" key={i}>
                    <div className="top-part">
                      <div className="skeleton skeleton-pict-icon" />
                      <div className="skeleton skeleton-pict-number" />
                    </div>

                    <div className="skeleton skeleton-pict-label" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="border">
          <div className="wrap">
            <div className="skeleton-description">
              <div className="skeleton skeleton-heading" />
              <div className="skeleton skeleton-line" />
              <div className="skeleton skeleton-line" />
              <div className="skeleton skeleton-line short" />
            </div>
          </div>
        </section>
      </>
    );
  }

  const cardData = {
    index: detail.index,
    titulek: detail.inzeraty_preklady[0]?.titulek ?? "",
    lokace: detail.adresy?.lokace ?? "",
    typ: detail.typy_nemovitosti?.typy_nemovitosti_preklady[0]?.nazev ?? "",
    status: detail.statusy?.statusy_preklady[0]?.nazev ?? "",
    cena_v_eur: detail.cena_v_eur,
    loznice: detail.loznice,
    koupelny: detail.koupelny,
    velikost: detail.velikost,
    obrazekId: detail.obrazky[0]?.id ?? 0,
    obrazekUrl: detail.obrazky[0] ? getMediaUrl(detail.obrazky[0]) : undefined,
    alt: detail.obrazky[0]?.obrazky_preklady[0]?.alt_text ?? "",
    status_id: detail.statusy_id,
  };
  const formatLocation = (address: string, lang: Lang) => {
    if (!address) return "";

    return address
      .replace(
        /Kanárske ostrovy|Kanárské ostrovy/g,
        {
          cs: "Kanárské ostrovy",
          sk: "Kanárske ostrovy",
          en: "Canary Islands",
        }[lang],
      )
      .replace(
        /Španělsko|Spain/g,
        {
          cs: "Španělsko",
          sk: "Španielsko",
          en: "Spain",
        }[lang],
      );
  };
  const handleCopy = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    toast.success(t("listing.copied"));
    setTimeout(() => setCopied(false), 300);
  };
  const lat = detail.adresy?.lat;
  const lng = detail.adresy?.lng;

  const detContent = detail?.inzeraty_preklady?.[0]?.detaily;
  const content = detail?.inzeraty_preklady?.[0]?.popis;

  return (
    <>
      <section className="hero-listing">
        <div className="wrap">
          <div className="listing-hero">
            <div className="null-row">
              <div className="property-type">
                <p className="eyebrow">
                  {` ${detail.typy_nemovitosti?.typy_nemovitosti_preklady[0]?.nazev} ${detail.statusy?.statusy_preklady[0]?.nazev?.toLowerCase()}`}
                </p>
              </div>

              <div className="listing-hero-icons pc">
                <div className="favorite">
                  <Favorite
                    list={false}
                    top={-42}
                    right={-12}
                    width={"26"}
                    height={"26"}
                    favorited={isFavorite}
                    onToggleFavorite={() => handleToggle()}
                  />
                </div>
                <div
                  onMouseEnter={() => setHoveredIcon("copy")}
                  onMouseLeave={() => setHoveredIcon(null)}
                  style={{
                    position: "relative",
                    width: "3rem",
                    cursor: "pointer",
                    display: "flex",
                    justifyContent: "center",
                  }}
                >
                  <img
                    onClick={handleCopy}
                    src="/listings/copy.svg"
                    style={{
                      cursor: "pointer",
                      background: copied ? "#87ceeb" : "",
                      borderRadius: "0.5rem",
                      transition: "background 0.2s ease-out",
                      width: "44px",
                      height: "44px",
                    }}
                    alt="copy link"
                  />
                  {hoveredIcon === "copy" && (
                    <Tooltip message={t("listing.copy")} top={-34} right={0} />
                  )}
                </div>
              </div>
            </div>
            <div className="first-row">
              <h1>{detail.inzeraty_preklady[0]?.titulek}</h1>
              <div className="prices pc ">
                <strong className="number euro">
                  {formatMoneyEUR(detail.cena_v_eur)}
                </strong>

                {price && (
                  <p className="number czk">
                    {"("}
                    {langId === 2
                      ? formatMoneyCZK(price)
                      : formatMoneyGBP(price)}
                    {""}
                    {")"}
                  </p>
                )}
              </div>
            </div>
            <div className="second-row mobile">
              <div className="prices mobile">
                <strong className="number euro">
                  {formatMoneyEUR(detail.cena_v_eur)}
                </strong>

                {price && (
                  <p className="number czk">
                    {"("}
                    {langId === 2
                      ? formatMoneyCZK(price)
                      : formatMoneyGBP(price)}
                    {""}
                    {")"}
                  </p>
                )}
              </div>
              <div className="single-icons-mobile">
                <Favorite
                  list={false}
                  top={-32}
                  right={0}
                  width={"22"}
                  height={"22"}
                  favorited={isFavorite}
                  onToggleFavorite={() => handleToggle()}
                />

                <div className="favorited-image">
                  <img
                    onClick={handleCopy}
                    src="/listings/copy.svg"
                    style={{
                      cursor: "pointer",
                      background: copied ? "var(--primary)" : "",
                      borderRadius: "0.5rem",
                      transition: "background 0.2s ease-out",
                      width: "38px",
                      height: "38px",
                    }}
                    alt="copy link"
                  />
                </div>
              </div>
            </div>
          </div>
          <ListingGallery
            index={detail.index}
            imagesProp={
              detail.obrazky?.map((img) => ({
                id: img.id,
                url: getMediaUrl(img),
                mimeType: img.mime_typ,
                alt: img.obrazky_preklady[0]?.alt_text ?? "",
              })) ?? []
            }
          />
          <div className="pictograms gray ">
            <Pictograms
              pictograms={detail?.inzeraty_piktogramy ?? []}
              bath={detail.koupelny}
              bed={detail.loznice}
              size={`${detail.velikost} m²`}
            />
          </div>
        </div>
      </section>
      <section className="border">
        <div className="wrap">
          <ExpandableDescription content={content} />
        </div>
      </section>
      <section>
        <div className="wrap" id="map-scroll">
          <div className="lower-section">
            <div className="map-wrapper" id="listing-map">
              <h3>{t("listing.location")}</h3>
              <div className="city">
                <strong>{t("listing.city")}</strong>{" "}
                <p>{detail?.adresy?.lokace}</p>
              </div>
              <div className="address">
                <img src="/utils/map-pin.svg" alt="map pin" />
                <p>{formatLocation(detail?.adresy?.cela_adresa, lang)}</p>
              </div>
              {lat != null && lng != null && (
                <Suspense
                  fallback={
                    <div
                      className="skeleton skeleton-map"
                      style={{
                        width: "100%",
                        height: "20rem",
                      }}
                    />
                  }
                >
                  <Map height="20rem" lat={lat} lng={lng} zoom={12} />
                </Suspense>
              )}
            </div>
            <div className="details-wrapper">
              <h3>{t("listing.detail")}</h3>
              <ContentRenderer data={detContent} />
            </div>
          </div>
        </div>
      </section>
      <section className="gray ">
        <div className="wrap contact">
          <p className="eyebrow">{t("form.subtitleDet")}</p>
          <h2>{t("form.titleDet")}</h2>
          <div className="details-form">
            <Card
              favorited={isFavorite}
              onToggleFavorite={() => handleToggle()}
              {...cardData}
            />
            <BaseForm from={1} what={2} index={detail.index} />
          </div>
        </div>
      </section>

      <section className="white services">
        <div className="wrap">
          <Carrousel
            similar={similar}
            loading={loadingSimilar}
            title={t("similar.title")}
            loadTxt={t("general.loading")}
            errTxt={t("similar.error")}
          />
        </div>
      </section>

      <section className="gray ">
        <div className="wrap">
          <Reviews />
        </div>
      </section>

      <section className=" white">
        <div className="wrap">
          <p className="eyebrow">{t("form.subtitleInq")}</p>
          <h2>{t("form.titleInq")}</h2>
          <BaseForm from={1} what={3} />
        </div>
      </section>
    </>
  );
}

export default SingleListing;
