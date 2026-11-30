import { useNavigate } from "react-router-dom";
import { useLang } from "../hooks/i18n/useLang";
import { useT } from "../i18n";
import Button from "../components/General/Button";
import "../styles/pages/not-found.css";

type Props = {
  missingTranslation?: boolean;
};

function NewsNotFound({ missingTranslation = false }: Props) {
  const t = useT();
  const { lang } = useLang();
  const navigate = useNavigate();

  return (
    <section>
      <div className="wrap">
        <div className="not-found">
          <h1>404</h1>

          <h2>
            {missingTranslation
              ? t("err404News.translationTitle")
              : t("err404News.subtext")}
          </h2>

          <p>
            {missingTranslation
              ? t("err404News.translationDescription")
              : t("err404News.description")}
          </p>

          <Button onClick={() => navigate(`/${lang}/news`)}>
            {t("err404News.button")}
          </Button>
        </div>
      </div>
    </section>
  );
}

export default NewsNotFound;
