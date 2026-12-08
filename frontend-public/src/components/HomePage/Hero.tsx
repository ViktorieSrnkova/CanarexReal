import { NavLink } from "react-router-dom";
import { useT } from "../../i18n";
import Button from "../General/Button";
import "../../styles/components/hero.css";
import { useLang } from "../../hooks/i18n/useLang";
import { preload } from "react-dom";

const heroImage = {
  src: "/pages/hero4-1120.webp",
  srcSet: [
    "/pages/hero4-480.webp 480w",
    "/pages/hero4-768.webp 768w",
    "/pages/hero4-1120.webp 1120w",
    "/pages/hero4-1672.webp 1600w",
  ].join(", "),
  sizes: "(min-width: 1760px) 1760px, 100vw",
};

const mobileHeroImage = {
  src: "/pages/hero4-mobile-768.webp",
  srcSet: [
    "/pages/hero4-mobile-480.webp 480w",
    "/pages/hero4-mobile-768.webp 768w",
    "/pages/hero4-mobile-1120.webp 1037w",
  ].join(", "),
  sizes: "100vw",
};

const Hero = () => {
  const isMobile = window.matchMedia("(max-width: 760px)").matches;

  const image = isMobile ? mobileHeroImage : heroImage;

  preload(image.src, {
    as: "image",
    fetchPriority: "high",
    imageSrcSet: image.srcSet,
    imageSizes: image.sizes,
  });

  const t = useT();

  const actions = t<
    {
      btn: string;
      href: string;
    }[]
  >("homepage.hero.actions");

  const { lang } = useLang();

  return (
    <section className="hp-hero" aria-labelledby="uvod">
      <picture className="hero-img pc">
        <source
          media="(max-width: 760px)"
          type="image/webp"
          srcSet={mobileHeroImage.srcSet}
          sizes={mobileHeroImage.sizes}
          width={1037}
          height={902}
        />
        <img
          {...heroImage}
          width={1600}
          height={902}
          alt={t("homepage.hero.alt")}
          fetchPriority="high"
          loading="eager"
        />
      </picture>

      <div className="wrap">
        <div className="copy">
          <p className="eyebrow">{t("homepage.hero.eyebrow")}</p>

          <h1 id="uvod">{t("homepage.hero.title")}</h1>

          <p className="lead pc">{t("homepage.hero.lead")}</p>

          <div className="actions">
            <NavLink className="btn" to={`/${lang}/${actions[0].href}`}>
              <Button>{actions[0].btn}</Button>
            </NavLink>

            <NavLink className="btn" to={`/${lang}/${actions[2].href}`}>
              <Button variant="secondary">{actions[2].btn}</Button>
            </NavLink>
          </div>

          <picture className="hero-img mobile">
            <source
              media="(max-width: 760px)"
              type="image/webp"
              srcSet={mobileHeroImage.srcSet}
              sizes={mobileHeroImage.sizes}
            />
            <img
              {...heroImage}
              width={1672}
              height={941}
              alt={t("homepage.hero.alt")}
              fetchPriority="high"
              loading="eager"
            />
          </picture>

          <p className="lead mobile">{t("homepage.hero.lead")}</p>

          <p className="care">{t("homepage.hero.care")}</p>

          <i className="signature">{t("homepage.hero.signature")}</i>
        </div>
      </div>
    </section>
  );
};

export default Hero;
