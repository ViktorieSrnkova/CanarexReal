import "../../styles/contact/medalion.css";
import Phone from "../../assets/Phone.svg";
import Mail from "../../assets/Mail.svg";
import Whatsapp from "../../assets/Whatsapp.svg";
import { formatPhoneNumber } from "../../utils/formatting";
type Props = {
  name: string;
  role: string;
  phoneMain?: string;
  phoneSecondary?: string;
  email?: string;
  image: string;
  imageSrcSet?: string;
  imageSizes?: string;
  imageWidth?: number;
  imageHeight?: number;
  alt: string;
  flagPath?: string[];
  flagAlts?: string[];
};

function Medalion(props: Props) {
  return (
    <div className="medalion-wrapper">
      <div className="medalion-graphic">
        <div className="medalion-blue-pettal">
          <img
            src={props.image}
            srcSet={props.imageSrcSet}
            sizes={props.imageSizes}
            alt={props.alt}
            loading="lazy"
            width={props.imageWidth ?? 200}
            height={props.imageHeight ?? 240}
            className="medalion-image"
            fetchPriority="auto"
          />

          <div className="medalion-person">
            <p className="medalion-name">{props.name}</p>
            <hr className="medalion-hr" />
            <div className="medalion-role">{props.role}</div>
          </div>
        </div>
      </div>
      <div className="medalion-info-wrapper">
        <div className="medalion-first-row">
          {props.phoneMain && (
            <div className="marginless number phone">
              {props.flagPath && props.flagAlts && (
                <img src={props.flagPath[0]} alt={props.flagAlts[0]} />
              )}
              <img src={Phone} alt="phone icon" height="20" />
              <a
                href={`tel:${formatPhoneNumber(props.phoneMain)}`}
                style={{ textDecoration: "none" }}
              >
                {formatPhoneNumber(props.phoneMain)}
              </a>
            </div>
          )}

          {props.phoneSecondary && (
            <div className="marginless number phone">
              {props.flagPath && props.flagAlts && (
                <img src={props.flagPath[1]} alt={props.flagAlts[1]} />
              )}
              <img src={Whatsapp} alt="phone icon" height="20" />

              <a
                href={`tel:${formatPhoneNumber(props.phoneSecondary)}`}
                style={{ textDecoration: "none" }}
              >
                {formatPhoneNumber(props.phoneSecondary)}
              </a>
            </div>
          )}
        </div>
        {props.email && (
          <div className="medalion-second-row">
            <a className="mail marginless" href={`mailto:${props.email}`}>
              <img src={Mail} alt="mail icon" height="16" />
              {props.email}
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

export default Medalion;
