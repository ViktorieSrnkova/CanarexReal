import JsonLd, { type JsonLdValue } from "./JsonLd";

type Props = {
  name: string;
  description: string;
  price?: number;
  currency?: string;
  image?: string;
};

export default function StructuredData({
  name,
  description,
  price,
  currency = "EUR",
  image,
}: Props) {
  const schema: JsonLdValue = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description,

    ...(image ? { image } : {}),

    ...(price !== undefined && price > 0
      ? {
          offers: {
            "@type": "Offer",
            price,
            priceCurrency: currency,
          },
        }
      : {}),
  };

  return <JsonLd schema={schema} />;
}
