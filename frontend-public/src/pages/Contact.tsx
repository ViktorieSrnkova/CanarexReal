import { lazy, Suspense } from "react";
const Map = lazy(() => import("../components/General/Map"));
import "../styles/pages/contact.css";
import Socials from "../components/Contact/Socials";
import Medalions from "../components/Contact/Medalions";
import FormSection from "../components/Forms/FormSection";

function Contact() {
  return (
    <>
      <FormSection />
      <div className="contact-map pc">
        <Suspense
          fallback={
            <div className="map-loader">
              <span className="spinner" />
            </div>
          }
        >
          <Map
            lat={28.239334}
            lng={-16.840377}
            height="20rem"
            zoom={16}
            contact={true}
          />
        </Suspense>
      </div>

      <Medalions />
      <div className="contact-map mobile">
        <Suspense
          fallback={
            <div className="map-loader">
              <span className="spinner" />
            </div>
          }
        >
          <Map
            lat={28.239334}
            lng={-16.840377}
            height="20rem"
            zoom={16}
            contact={true}
          />
        </Suspense>
      </div>
      <Socials />
    </>
  );
}

export default Contact;
