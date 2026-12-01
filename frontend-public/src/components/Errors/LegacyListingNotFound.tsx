import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useLang } from "../../hooks/i18n/useLang";
import { getLegacyListingLang } from "../../utils/legacyListingPath";
import ListingNotFound from "./ListingNotFound";
import Page404 from "../../pages/404";

export default function LegacyListingNotFound() {
  const { pathname } = useLocation();
  const { lang, setLang } = useLang();

  const legacyLang = getLegacyListingLang(pathname);

  useEffect(() => {
    if (legacyLang && legacyLang !== lang) {
      setLang(legacyLang);
    }
  }, [legacyLang, lang, setLang]);

  if (!legacyLang) {
    return <Page404 />;
  }

  if (lang !== legacyLang) {
    return null;
  }

  return <ListingNotFound />;
}
