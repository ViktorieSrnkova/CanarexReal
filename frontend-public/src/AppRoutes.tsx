import { lazy, Suspense, useEffect, useState } from "react";
import { Routes, Route, Navigate, useParams } from "react-router-dom";
import PublicLayout from "./layouts/PublicLayout";
import PageSEO from "./components/SEO/PageSEO";
import HomePage from "./pages/HomePage";

/* const Contact = lazy(() => import("./pages/Contact"));
 */ const Listings = lazy(() => import("./pages/Listings"));
const SingleListing = lazy(() => import("./pages/SingleListing"));
const FAQ = lazy(() => import("./pages/FAQ"));
const GDPR = lazy(() => import("./pages/GDPR"));
const Map = lazy(() => import("./pages/Map"));
const Mortgage = lazy(() => import("./pages/Mortgage"));
const News = lazy(() => import("./pages/News"));
/* const Services = lazy(() => import("./pages/Services"));
 */ const SingleNews = lazy(() => import("./pages/SingleNews"));
import { LangGuard } from "./components/SEO/LangGuard";
import type { FxRates } from "./types/general";
import { RangesContext, type Ranges } from "./RangesContext";
import { getFxRates, getRanges } from "./api/listings";
import { FxContext } from "./FxContext";
import { ProtectedRoute } from "./Auth/protectedRoute";
const Favorites = lazy(() => import("./pages/Favorites"));
const Forms = lazy(() => import("./pages/Forms"));
const UserSettings = lazy(() => import("./pages/UserSettings"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const Sponsors = lazy(() => import("./pages/Sponsors"));
import { getDailyCache, setDailyCache } from "./utils/dailyCache";
const Page404 = lazy(() => import("./pages/404"));
const LegacyListingNotFound = lazy(
  () => import("./components/Errors/LegacyListingNotFound"),
);
import { useLocation } from "react-router-dom";
import { getBrowserLanguage } from "./utils/browserLanguage";
import Contact from "./pages/Contact";
import Services from "./pages/Services";

function ListingDetailRoute() {
  const { lang, index } = useParams();

  return <SingleListing key={`${lang}:${index}`} />;
}

function NewsDetailRoute() {
  const { lang, id } = useParams();

  return <SingleNews key={`${lang}:${id}`} />;
}
function RootRedirect() {
  const { search, hash } = useLocation();

  return (
    <Navigate
      to={{
        pathname: `/${getBrowserLanguage()}`,
        search,
        hash,
      }}
      replace
    />
  );
}

export default function AppRoutes() {
  const { pathname } = useLocation();

  const needsRates = /^\/(?:cs|en|sk)\/listings\/[^/]+\/?$/.test(pathname);

  const needsRanges = /^\/(?:cs|en|sk)\/(?:listings|map)\/?$/.test(pathname);
  const [rates, setRates] = useState<FxRates | null>(() =>
    getDailyCache<FxRates>("fx-rates"),
  );
  const [ranges, setRanges] = useState<Ranges | null>(() =>
    getDailyCache<Ranges>("filter-ranges"),
  );

  useEffect(() => {
    if (!needsRates || rates !== null) return;

    let cancelled = false;

    async function loadRates() {
      try {
        const data = await getFxRates();

        if (cancelled) return;

        setRates(data);
        setDailyCache("fx-rates", data);
      } catch (err) {
        console.error("Failed to load FX rates:", err);
      }
    }

    void loadRates();

    return () => {
      cancelled = true;
    };
  }, [rates, needsRates]);

  useEffect(() => {
    if (!needsRanges || ranges !== null) return;

    let cancelled = false;

    async function loadRanges() {
      try {
        const data = await getRanges();

        if (cancelled) return;

        const normalizedRanges: Ranges = {
          price: [data.min.cena_v_eur, data.max.cena_v_eur],
          size: [data.min.velikost, data.max.velikost],
        };

        setRanges(normalizedRanges);
        setDailyCache("filter-ranges", normalizedRanges);
      } catch (err) {
        console.error("Failed to load ranges for filters:", err);
      }
    }

    void loadRanges();

    return () => {
      cancelled = true;
    };
  }, [ranges, needsRanges]);

  return (
    <>
      <PageSEO />
      <Suspense fallback={<div />}>
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/properties/*" element={<LegacyListingNotFound />} />
          <Route
            path="/:lang"
            element={
              <LangGuard>
                <PublicLayout />
              </LangGuard>
            }
          >
            <Route path="properties/*" element={<LegacyListingNotFound />} />
            <Route index element={<HomePage />} />
            <Route path="contact" element={<Contact />} />
            <Route path="faq" element={<FAQ />} />
            <Route path="gdpr" element={<GDPR />} />
            <Route path="sponsors" element={<Sponsors />} />

            <Route
              path="listings"
              element={
                <RangesContext.Provider value={ranges}>
                  <Listings />
                </RangesContext.Provider>
              }
            />
            <Route
              path="map"
              element={
                <RangesContext.Provider value={ranges}>
                  <Map />
                </RangesContext.Provider>
              }
            />
            <Route path="mortgage" element={<Mortgage />} />
            <Route path="news" element={<News />} />
            <Route path="services" element={<Services />} />
            <Route
              path="me"
              element={
                <ProtectedRoute>
                  <UserSettings />
                </ProtectedRoute>
              }
            />
            <Route path="reset-password" element={<ResetPassword />} />
            <Route
              path="favorites"
              element={
                <ProtectedRoute>
                  <Favorites />
                </ProtectedRoute>
              }
            />
            <Route
              path="forms"
              element={
                <ProtectedRoute>
                  <Forms />
                </ProtectedRoute>
              }
            />
            <Route
              path="listings/:index"
              element={
                <FxContext.Provider value={rates}>
                  <ListingDetailRoute />
                </FxContext.Provider>
              }
            />

            <Route path="news/:id" element={<NewsDetailRoute />} />
            <Route path="*" element={<Page404 />} />
          </Route>
          <Route path="*" element={<Page404 />} />
        </Routes>
      </Suspense>
    </>
  );
}
