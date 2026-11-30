import { Link } from "react-router-dom";
import Button from "../components/General/Button";
import { useLang } from "../hooks/i18n/useLang";
import { useT } from "../i18n";
import "../styles/pages/not-found.css";

function ListingNotFound() {
  const t = useT();
  const { lang } = useLang();
  return (
    <section>
      <div className="wrap">
        <div className="not-found">
          <h1>{t("err404Listing.title")}</h1>
          <h2>{t("err404Listing.subtext")}</h2>
          <p>{t("err404Listing.description")}</p>
          <Button>
            <Link className="no-underline" to={`/${lang}/listings`}>
              {t("err404Listing.button")}
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

export default ListingNotFound;
