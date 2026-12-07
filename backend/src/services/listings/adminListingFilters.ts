import type { Prisma } from "@prisma/client";
import type { AuthRequest } from "../../middleware/auth.js";
import {
  toNumberFilter,
  toQueryString,
  toNumberList,
  toStringList,
  toNumberOrRangeFilter,
  toNumberRangeFilter,
} from "../../utils/queryHelper.js";
import { CZECH_LANG_ID } from "../../constants.js";

export const PROPERTY_TYPE_CODES = new Set([
  "apartman",
  "dum",
  "vila",
  "garsonka",
  "pozemek",
]);

export const containsText = (value: string) => ({
  contains: value,
  mode: "insensitive" as const,
});

export const buildSearchWhere = (
  value: string,
): Prisma.inzeratyWhereInput[] => {
  const query = value.trim();
  if (!query) return [];

  const conditions: Prisma.inzeratyWhereInput[] = [
    {
      statusy: {
        is: {
          OR: [
            { kod: containsText(query) },
            {
              statusy_preklady: {
                some: {
                  jazyky_id: CZECH_LANG_ID,
                  nazev: containsText(query),
                },
              },
            },
          ],
        },
      },
    },
    {
      typy_nemovitosti: {
        is: {
          OR: [
            { kod: containsText(query) },
            {
              typy_nemovitosti_preklady: {
                some: {
                  jazyky_id: CZECH_LANG_ID,
                  nazev: containsText(query),
                },
              },
            },
          ],
        },
      },
    },
    {
      inzeraty_piktogramy: {
        some: {
          piktogramy: {
            is: {
              OR: [
                { nazev: containsText(query) },
                {
                  piktogramy_preklady: {
                    some: {
                      jazyky_id: CZECH_LANG_ID,
                      nazev: containsText(query),
                    },
                  },
                },
              ],
            },
          },
        },
      },
    },
  ];

  const numberValue = toNumberFilter(query);
  if (numberValue !== undefined) {
    conditions.push(
      { index: numberValue },
      { cena_v_eur: numberValue },
      { loznice: numberValue },
      { koupelny: numberValue },
      { velikost: numberValue },
    );
  }

  return conditions;
};

export const buildListingsWhere = (
  query: AuthRequest["query"],
  oblast_prodeje: string,
) => {
  const where: Prisma.inzeratyWhereInput = {};
  const addressFilter: Prisma.adresyWhereInput = {
    oblast_prodeje: oblast_prodeje,
  };

  const searchConditions = buildSearchWhere(toQueryString(query.query));
  if (searchConditions.length > 0) {
    where.OR = searchConditions;
  }

  const index = toNumberFilter(query.index);
  if (index !== undefined) {
    where.index = index;
  }

  const statusIds = toNumberList(query.statusIds);
  if (statusIds.length > 0) {
    where.statusy_id = { in: statusIds };
  }

  const typeCodes = toStringList(query.typeCodes).filter((code) =>
    PROPERTY_TYPE_CODES.has(code),
  );
  if (typeCodes.length > 0) {
    where.typy_nemovitosti = {
      is: {
        kod: { in: typeCodes },
      },
    };
  }

  const price = toNumberOrRangeFilter(
    query.price,
    query.priceFrom,
    query.priceTo,
  );
  if (price !== undefined) {
    where.cena_v_eur = price;
  }

  const size = toNumberRangeFilter(query.sizeFrom, query.sizeTo);
  if (size !== undefined) {
    where.velikost = size;
  }

  const location = toQueryString(query.location);
  if (location) {
    addressFilter.lokace = containsText(location);
  }

  const komplex = toQueryString(query.komplex);

  if (komplex) {
    addressFilter.komplex = containsText(komplex);
  }

  where.adresy = {
    is: addressFilter,
  };

  const bedrooms = toNumberOrRangeFilter(
    query.bedrooms,
    query.bedroomsFrom,
    query.bedroomsTo,
  );
  if (bedrooms !== undefined) {
    where.loznice = bedrooms;
  }

  const bathrooms = toNumberOrRangeFilter(
    query.bathrooms,
    query.bathroomsFrom,
    query.bathroomsTo,
  );
  if (bathrooms !== undefined) {
    where.koupelny = bathrooms;
  }

  const pictogramIds = toNumberList(query.pictogramIds);
  if (pictogramIds.length > 0) {
    where.inzeraty_piktogramy = {
      some: {
        piktogramy_id: { in: pictogramIds },
      },
    };
  }

  return where;
};

export const buildListingsOrderBy = (
  sortField: string,
  sortOrder: string,
): Prisma.inzeratyOrderByWithRelationInput[] => {
  const defaultOrder: Prisma.inzeratyOrderByWithRelationInput[] = [
    { poradi: "desc" },
    { id: "asc" },
  ];

  if (sortOrder !== "ascend" && sortOrder !== "descend") {
    return defaultOrder;
  }

  const direction: Prisma.SortOrder = sortOrder === "ascend" ? "asc" : "desc";

  switch (sortField) {
    case "index":
      return [{ index: direction }, { id: "asc" }];

    case "price":
      return [{ cena_v_eur: direction }, { id: "asc" }];

    case "size":
      return [{ velikost: direction }, { id: "asc" }];

    case "location":
      return [
        {
          adresy: {
            lokace: direction,
          },
        },
        { id: "asc" },
      ];

    default:
      return defaultOrder;
  }
};
