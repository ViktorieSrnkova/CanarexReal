import ReactDOM from "react-dom/client";
import App from "./App";
/* import "./styles/fonts.css"; */
import "./styles/global.css";
import { LangProvider } from "./i18n/LangProvider";
import { AuthProvider } from "./Auth/AuthProvider";
import CookieConsentManager from "./components/CookieConsentManager";

/* document.head
  .querySelectorAll('[data-rh="true"]')
  .forEach((element) => element.remove()); */

ReactDOM.createRoot(document.getElementById("root")!).render(
  <LangProvider>
    <CookieConsentManager />
    <AuthProvider>
      <App />
    </AuthProvider>
  </LangProvider>,
);
