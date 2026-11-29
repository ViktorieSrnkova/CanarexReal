import { useParams } from "react-router-dom";
import Page404 from "../../pages/404";

export function LangGuard({ children }: { children: React.ReactNode }) {
  const { lang } = useParams();

  if (lang !== "cs" && lang !== "en" && lang !== "sk") {
    return <Page404 />;
  }

  return <>{children}</>;
}
