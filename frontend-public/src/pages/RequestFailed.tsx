import { useT } from "../i18n";
import Button from "../components/General/Button";
import "../styles/pages/not-found.css";

function RequestFailed() {
  const t = useT();

  return (
    <section>
      <div className="wrap">
        <div className="not-found">
          <h1>{t("requestFailed.title")}</h1>
          <h2>{t("requestFailed.subtext")}</h2>
          <p>{t("requestFailed.description")}</p>

          <Button onClick={() => window.location.reload()}>
            {t("requestFailed.button")}
          </Button>
        </div>
      </div>
    </section>
  );
}

export default RequestFailed;
