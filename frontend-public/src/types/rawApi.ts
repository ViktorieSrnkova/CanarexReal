export type MediaRaw = {
  id: number;
  url: string;
  mime_typ: string;
};

export type ListingThumbnailImage = MediaRaw & {
  obrazky_preklady: {
    alt_text: string;
  }[];
};

export type ListingImageRaw = ListingThumbnailImage & {
  poradi: number;
};

export type NewsThumbnailImage = MediaRaw & {
  alt: string | null;
};

export type ListingThumbnail = {
  id: number;
  index: number;
  cena_v_eur: number;
  loznice: number;
  koupelny: number;
  velikost: number;
  statusy_id: number;
  is_favorite: boolean;
  obrazky: ListingThumbnailImage[];

  statusy: {
    statusy_preklady: {
      nazev: string;
    }[];
  };

  typy_nemovitosti: {
    typy_nemovitosti_preklady: {
      nazev: string;
    }[];
  };

  adresy: {
    lokace: string;
    mesto: string;
    lat: number;
    lng: number;
  } | null;

  inzeraty_preklady: {
    titulek: string;
  }[];
};

export type ListingsThumbResponse = {
  thumbnails: ListingThumbnail[];
  total: number;
};

type listingDetailSelect = {
  id: number;
  index: number;
  cena_v_eur: number;
  loznice: number;
  koupelny: number;
  velikost: number;
  reprezentativni: boolean;
  datum_vytvoreni: string;
  statusy_id: number;
  is_favorite: boolean;
  typy_nemovitosti_id: number;
  datum_zmeny: string;
  inzeraty_preklady: {
    titulek: string;
    popis: string;
    detaily: string;
  }[];

  adresy: {
    ulice: string | null;
    cislo_popisne: string | null;
    lokace: string;
    mesto: string;
    lat: number;
    lng: number;
    cela_adresa: string;
    smerovaci_cislo: string | null;
    staty: {
      kod: string;
      stat_preklady: {
        nazev: string;
      }[];
    };
  };

  statusy: {
    kod: string;
    statusy_preklady: {
      nazev: string;
    }[];
  };

  typy_nemovitosti: {
    kod: string;
    typy_nemovitosti_preklady: {
      nazev: string;
    }[];
  };

  obrazky: ListingImageRaw[];
};

export type PictogramDTO = {
  id: number;
  name: string | null;
  iconSvg: string | null;
};
export type ListingDetailResponse = listingDetailSelect & {
  inzeraty_piktogramy: PictogramDTO[];
};

export type NewsThumbnail = {
  id: number;
  datum_vytvoreni: string;
  titulek: string | null;
  image: NewsThumbnailImage | null;
};
export type NewsThumbsResponse = {
  thumbnails: NewsThumbnail[];
  total: number;
};
export type NewsDetail = {
  id: number;
  datum_vytvoreni: string;
  titulek: string | null;
  text: string | null;
  obrazek: NewsThumbnailImage | null;
};

export type MeResponse = {
  jmeno: string;
  prijmeni: string | null;
  email: string;
  telefon: string | null;
  favoritesCount: number;
  formsCount: number;
  newsletter: boolean;
};

export type Coordinates = {
  lat: number;
  lng: number;
};

export type MapListing = {
  index: number;
  cena_v_eur: number;
  coordinates: Coordinates;
};
export type MapResponse = {
  mapData: MapListing[];
  total: number;
};
