import "../styles/pages/homePage.css";
import Reviews from "../components/Reviews/Reviews";
import Trust from "../components/HomePage/Trust";
import ContactOverview from "../components/HomePage/ContactOverview";
import ServicesOverview from "../components/HomePage/ServicesOverview";
import Hero from "../components/HomePage/Hero";
import RegisterWithUs from "../components/HomePage/RegisterWithUs";

function HomePage() {
  return (
    <>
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
