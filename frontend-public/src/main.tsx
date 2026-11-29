import ReactDOM from "react-dom/client";
import App from "./App";
/* import "./styles/fonts.css"; */
import "./styles/global.css";
import { LangProvider } from "./i18n/LangProvider";
import { AuthProvider } from "./Auth/AuthProvider";
import { HelmetProvider } from "react-helmet-async";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <HelmetProvider>
    <LangProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </LangProvider>
  </HelmetProvider>,
);
