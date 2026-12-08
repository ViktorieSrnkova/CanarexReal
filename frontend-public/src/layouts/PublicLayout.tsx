import { Outlet } from "react-router-dom";
import { Suspense, useEffect, useState } from "react";
import Header from "../components/Layout/Header";
import Footer from "../components/Layout/Footer";
import "../styles/layout/publicLayout.css";
import ScrollToTop from "../components/General/ScrollToTop";
import FloatingMobileActions from "../components/Mobile/FloatingMobileActions";
import { useSyncLangRoute } from "../hooks/i18n/useSyncLandRoute";

export default function PublicLayout() {
  useSyncLangRoute();

  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <ScrollToTop />

      <div className="layout">
        <header className={`layout__header ${isScrolled ? "scrolled" : ""}`}>
          <Header />
        </header>
        <Suspense fallback={<div className="layout__loading" />}>
          <main className="layout__main">
            <div className="layout__content">
              <Outlet />
            </div>
          </main>

          <div className="layout__footer">
            <Footer />
            <FloatingMobileActions />
          </div>
        </Suspense>
      </div>
    </>
  );
}
