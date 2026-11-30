import { ORGANIZATION } from "../../config/organization.js";
import type { Lang } from "../../config/languages.js";
import type { JsonLdObject } from "../../types/seo.js";
import { buildAbsoluteUrl } from "../../utils/publicUrls.js";
import type { getPublishedListing } from "./publishedContent.service.js";
import { getPublicMediaUrl } from "../../utils/mediaUrls.js";

export function buildJsonLd(...entities: JsonLdObject[]): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@graph": entities,
  };
}

export function getOrganizationReference(): JsonLdObject {
  return {
    "@id": ORGANIZATION.id,
  };
}

export function getOrganizationSchema(): JsonLdObject {
  const org = ORGANIZATION;

  return {
    "@type": "RealEstateAgent",
    "@id": org.id,

    name: org.name,
    url: org.url,
    email: org.email,
    telephone: org.telephone,

    ...(org.logo ? { logo: org.logo } : {}),
    ...(org.image ? { image: org.image } : {}),

    address: {
      "@type": "PostalAddress",
      ...org.address,
    },

    geo: {
      "@type": "GeoCoordinates",
      ...org.geo,
    },

    contactPoint: org.contactPoints.map((contact) => ({
      "@type": "ContactPoint",
      ...contact,
    })),

    sameAs: org.sameAs,

    areaServed: {
      "@type": "Place",
      name: "Tenerife",
      containedInPlace: {
        "@type": "Country",
        name: "Spain",
      },
    },
  };
}

export function getWebsiteSchema(): JsonLdObject {
  return {
    "@type": "WebSite",
    "@id": buildAbsoluteUrl("/#website"),
    name: ORGANIZATION.name,
    url: ORGANIZATION.url,
    inLanguage: ["cs", "en", "sk"],
    publisher: getOrganizationReference(),
  };
}

type BreadcrumbItem = {
  name: string;
  url: string;
};

export function getBreadcrumbSchema(items: BreadcrumbItem[]): JsonLdObject {
  return {
    "@type": "BreadcrumbList",

    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function getWebPageSchema(
  url: string,
  lang: Lang,
  title: string,
  description: string,
  type: "WebPage" | "ContactPage" | "CollectionPage" = "WebPage",
): JsonLdObject {
  return {
    "@type": type,
    "@id": `${url}#webpage`,

    url,
    name: title,
    description,
    inLanguage: lang,

    isPartOf: {
      "@id": buildAbsoluteUrl("/#website"),
    },

    publisher: getOrganizationReference(),
  };
}
type ArticleSchemaInput = {
  url: string;
  lang: Lang;
  title: string;
  description: string;
  datePublished: string;
  image?: string;
};

export function getArticleSchema({
  url,
  lang,
  title,
  description,
  datePublished,
  image,
}: ArticleSchemaInput): JsonLdObject {
  return {
    "@type": "Article",
    "@id": `${url}#article`,

    url,
    headline: title,
    description,
    inLanguage: lang,
    datePublished,

    ...(image ? { image: [image] } : {}),

    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },

    publisher: getOrganizationReference(),
  };
}
type PublishedListing = NonNullable<
  Awaited<ReturnType<typeof getPublishedListing>>
>;

const PROPERTY_TYPES: Record<number, string> = {
  1: "Apartment",
  2: "House",
  3: "House",
  4: "Apartment",
  5: "Place",
};

const AVAILABILITY: Record<number, string> = {
  1: "https://schema.org/InStock",
  2: "https://schema.org/SoldOut",
  3: "https://schema.org/OutOfStock",
};
function parseCoordinate(
  value: unknown,
  min: number,
  max: number,
): number | null {
  if (value === null || value === undefined || String(value).trim() === "") {
    return null;
  }

  const number = Number(value);

  return Number.isFinite(number) && number >= min && number <= max
    ? number
    : null;
}

function buildPropertyAddress(
  address: PublishedListing["adresy"],
): JsonLdObject | null {
  if (!address) return null;

  const streetAddress = [address.ulice, address.cislo_popisne]
    .filter(Boolean)
    .join(" ");

  const locality = address.mesto || address.lokace;

  const result: JsonLdObject = {
    "@type": "PostalAddress",

    ...(streetAddress ? { streetAddress } : {}),

    ...(locality ? { addressLocality: locality } : {}),

    ...(address.smerovaci_cislo ? { postalCode: address.smerovaci_cislo } : {}),

    ...(address.staty?.kod ? { addressCountry: address.staty.kod } : {}),
  };

  return Object.keys(result).length > 1 ? result : null;
}
type ListingSchemaInput = {
  listing: PublishedListing;
  url: string;
  lang: Lang;
  title: string;
  description: string;
};

export function getRealEstateListingSchema({
  listing,
  url,
  lang,
  title,
  description,
}: ListingSchemaInput): JsonLdObject {
  const propertyType = PROPERTY_TYPES[listing.typy_nemovitosti_id] ?? "Place";

  const propertyTypeName =
    listing.typy_nemovitosti?.typy_nemovitosti_preklady[0]?.nazev;

  const isAccommodation =
    propertyType === "Apartment" || propertyType === "House";

  const images = listing.obrazky.map(getPublicMediaUrl);

  const address = buildPropertyAddress(listing.adresy);

  const latitude = parseCoordinate(listing.adresy?.lat, -90, 90);

  const longitude = parseCoordinate(listing.adresy?.lng, -180, 180);

  const price = Number(listing.cena_v_eur);
  const size = Number(listing.velikost);

  const property: JsonLdObject = {
    "@type": propertyType,

    "@id": buildAbsoluteUrl(`/#property-${listing.index}`),

    name: title,
    description,
    identifier: String(listing.index),

    ...(images.length > 0 ? { image: images } : {}),

    ...(address ? { address } : {}),

    ...(latitude !== null && longitude !== null
      ? {
          geo: {
            "@type": "GeoCoordinates",
            latitude,
            longitude,
          },
        }
      : {}),

    ...(isAccommodation && listing.loznice !== null && listing.loznice >= 0
      ? {
          numberOfBedrooms: listing.loznice,
        }
      : {}),

    ...(isAccommodation && listing.koupelny !== null && listing.koupelny >= 0
      ? {
          numberOfBathroomsTotal: listing.koupelny,
        }
      : {}),

    ...(isAccommodation && Number.isFinite(size) && size > 0
      ? {
          floorSize: {
            "@type": "QuantitativeValue",
            value: size,
            unitCode: "MTK",
            unitText: "m²",
          },
        }
      : {}),

    ...(isAccommodation && propertyTypeName
      ? {
          accommodationCategory: propertyTypeName,
        }
      : {}),
  };

  const availability = AVAILABILITY[listing.statusy_id];

  const offer: JsonLdObject = {
    "@type": "Offer",
    "@id": `${url}#offer`,

    url,

    businessFunction: "http://purl.org/goodrelations/v1#Sell",

    ...(Number.isFinite(price) && price > 0
      ? {
          price,
          priceCurrency: "EUR",
        }
      : {}),

    ...(availability ? { availability } : {}),

    itemOffered: property,
  };

  return {
    "@type": "RealEstateListing",
    "@id": `${url}#listing`,

    url,
    name: title,
    description,
    inLanguage: lang,

    identifier: String(listing.index),

    datePosted: listing.datum_vytvoreni.toISOString(),

    dateModified: listing.datum_zmeny.toISOString(),

    ...(images.length > 0 ? { image: images } : {}),

    ...(propertyTypeName ? { keywords: propertyTypeName } : {}),

    isPartOf: {
      "@id": buildAbsoluteUrl("/#website"),
    },

    publisher: getOrganizationReference(),

    offers: offer,
  };
}
