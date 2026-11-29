import { useParams } from "react-router-dom";
import { useEffect } from "react";
import { useLang } from "./useLang";

export function useSyncLangRoute() {
  const { lang } = useParams();
  const { setLang } = useLang();

  useEffect(() => {
    if (lang === "cs" || lang === "en" || lang === "sk") {
      setLang(lang);
    }
  }, [lang, setLang]);
}
