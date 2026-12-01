import { useNavigate, useParams } from "react-router-dom";
import { useT } from "../../i18n";
import Button from "../General/Button";
import "../../styles/pages/istingUnavailable.css";
import { useEffect, useState } from "react";
import { getSimilarListings } from "../../api/listings";
import Carrousel from "../Listing/Carrousel";
import { useLang } from "../../hooks/i18n/useLang";
import { LANGUAGE_TO_ID } from "../../types/general";
import type { ListingThumbnail } from "../../types/rawApi";
import { useAuth } from "../../Auth/authStore";
import "../../styles/pages/not-found.css";

export function ListingUnavailable() {
  const t = useT();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { index } = useParams<{ index: string }>();
  const { lang } = useLang();
  const langId = LANGUAGE_TO_ID[lang];
  const [similar, setSimilar] = useState<ListingThumbnail[]>([]);
  const [loadingSimilar, setLoadingSimilar] = useState(false);

  useEffect(() => {
    if (!index) return;

    let cancelled = false;

    const loadSimilar = async () => {
      setSimilar([]);
      setLoadingSimilar(true);

      try {
        const data = await getSimilarListings(index, langId);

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
  }, [index, langId, user]);
  return (
    <>
      <section>
        <div className="wrap">
          <div className="not-found">
            <h1>{t("err404Lang.title")}</h1>
            <h2>{t("err404Lang.subtext")}</h2>
            <p>{t("err404Lang.description")}</p>

            <Button onClick={() => navigate(`/${lang}/listings`)}>
              {t("err404Lang.button")}
            </Button>
            <Carrousel
              similar={similar}
              loading={loadingSimilar}
              title={t("similar.title")}
              loadTxt={t("general.loading")}
              errTxt={t("similar.error")}
            />
          </div>
        </div>
      </section>
    </>
  );
}
