import { useEffect, useState } from "react";
import { useLang } from "../hooks/i18n/useLang";
import { LANGUAGE_TO_ID } from "../types/general";
import { getNewsDetail } from "../api/news";
import { useParams } from "react-router-dom";
import type { NewsDetail } from "../types/rawApi";
import "../styles/pages/single-news.css";
import ContentRenderer from "../components/Editor/ContentRenderer";
import { getMediaUrl } from "../utils/mediaUrls";
import { parsePublicId } from "../utils/parsePublicId";
import NewsNotFound from "../components/Errors/NewsNotFound";
import RequestFailed from "../components/Errors/RequestFailed";
import axios from "axios";

type NewsError = "not-found" | "translation-not-found" | "request-failed";

function SingleNews() {
  const [news, setNews] = useState<NewsDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<NewsError | null>(null);

  const { lang } = useLang();
  const langId = LANGUAGE_TO_ID[lang];
  const { id } = useParams();

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError(null);
      setNews(null);

      const parsedId = parsePublicId(id);

      if (parsedId === null) {
        setError("not-found");
        setLoading(false);
        return;
      }

      try {
        const formatted = await getNewsDetail(String(parsedId), langId);

        if (!cancelled) {
          if (formatted) {
            setNews(formatted);
          } else {
            setError("request-failed");
          }
        }
      } catch (err) {
        if (cancelled) return;

        if (axios.isAxiosError(err) && err.response?.status === 404) {
          setError(
            err.response.data?.code === "NEWS_TRANSLATION_NOT_FOUND"
              ? "translation-not-found"
              : "not-found",
          );
        } else {
          console.error("News detail error:", err);
          setError("request-failed");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [id, langId]);

  if (error === "not-found") {
    return <NewsNotFound />;
  }

  if (error === "translation-not-found") {
    return <NewsNotFound missingTranslation />;
  }

  if (error === "request-failed") {
    return <RequestFailed />;
  }

  return (
    <section>
      <div className="information wrap">
        <div className="single-news">
          {loading || !news ? (
            <div className="wrap centerer">
              <span className="spinner" />
            </div>
          ) : (
            <>
              <div className="wrap">
                <h1>{news.titulek}</h1>
              </div>

              {news.obrazek && (
                <div className="news-image">
                  <img
                    src={getMediaUrl(news.obrazek)}
                    alt={news.obrazek.alt ?? ""}
                  />
                </div>
              )}

              <div className="news-text wrap">
                {news.text && <ContentRenderer data={news.text} />}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

export default SingleNews;
