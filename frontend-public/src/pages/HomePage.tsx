import "../styles/pages/homePage.css";
import JsonLd from "../components/SEO/JsonLd";
import Reviews from "../components/Reviews/Reviews";
import Trust from "../components/HomePage/Trust";
import ContactOverview from "../components/HomePage/ContactOverview";
import ServicesOverview from "../components/HomePage/ServicesOverview";
import Hero from "../components/HomePage/Hero";
import RegisterWithUs from "../components/HomePage/RegisterWithUs";

function HomePage() {
  return (
    <>
      <JsonLd
        schema={{
          "@context": "https://schema.org",
          "@type": "RealEstateAgent",
          "@id": "https://canarexreal.com/#organization",
          name: "CanarexReal",
          areaServed: {
            "@type": "Place",
            name: "Tenerife, Spain",
          },
          url: "https://canarexreal.com",
        }}
      />

      <Hero />
      <Trust />
      <ServicesOverview />

      <section className="hp-reviews gray">
        <div className="wrap">
          <Reviews />
        </div>
      </section>

      <RegisterWithUs />
      <ContactOverview />
    </>
  );
}

export default HomePage;
