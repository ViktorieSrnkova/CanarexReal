import { Link } from "react-router-dom";
import "../../styles/newscard.css";
import { useLang } from "../../hooks/i18n/useLang";
import ShimmerLoader from "../General/ShimmerLoader";
import { getMediaUrl } from "../../utils/mediaUrls";

type Props = {
  id?: number;
  img_id?: number;
  img_url?: string | undefined;
  alt: string;
  title: string;
};

function Card({ id, img_id, img_url, alt, title }: Props) {
  const { lang } = useLang();

  if (!id) {
    return null;
  }

  const imageUrl = img_id
    ? getMediaUrl({
        id: img_id,
        url: img_url,
      })
    : undefined;
  return (
    <div className="news-card">
      <Link to={`/${lang}/news/${id}`} className="news-card-link">
        {imageUrl && (
          <ShimmerLoader
            key={imageUrl}
            src={imageUrl}
            alt={alt ?? ""}
            className="news-img"
          />
        )}
        <div className="title-wrapper">
          <h2 className="news-title">{title}</h2>
        </div>
      </Link>
    </div>
  );
}

export default Card;
