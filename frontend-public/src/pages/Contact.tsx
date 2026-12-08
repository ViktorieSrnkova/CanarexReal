import "../styles/pages/contact.css";
import Socials from "../components/Contact/Socials";
import Medalions from "../components/Contact/Medalions";
import FormSection from "../components/Forms/FormSection";
import DeferredMap from "../components/General/DeferredMap";

function Contact() {
  const mapProps = {
    lat: 28.239334,
    lng: -16.840377,
    height: "20rem",
    zoom: 16,
    contact: true,
  };

  return (
    <>
      <FormSection />

      <div className="contact-map pc">
        <DeferredMap {...mapProps} />
      </div>

      <Medalions />

      <div className="contact-map mobile">
        <DeferredMap {...mapProps} />
      </div>

      <Socials />
    </>
  );
}

export default Contact;
