import type { Prisma } from "@prisma/client";
import {
  toValidNumber,
  toNumberArray,
  getQueryArray,
  toQueryString,
} from "../../utils/queryHelper.js";
import { SOLD_STATUS_ID } from "../../constants.js";

export const SORT_MAP = {
  price_asc: { cena_v_eur: "asc" },
  price_desc: { cena_v_eur: "desc" },
  newest: { datum_vytvoreni: "desc" },
  default: { poradi: "desc" },
} satisfies Record<string, Prisma.inzeratyOrderByWithRelationInput>;

export const toRange = (
  from?: unknown,
  to?: unknown,
): Prisma.IntFilter | undefined => {
  const gte = toValidNumber(from);
  const lte = toValidNumber(to);

  const filter: Prisma.IntFilter = {};

  if (gte !== undefined) filter.gte = gte;
  if (lte !== undefined) filter.lte = lte;

  return Object.keys(filter).length > 0 ? filter : undefined;
};

export const toInFilter = (
  arr: unknown,
  min = 1,
): { in: number[] } | undefined => {
  const numbers = toNumberArray(arr, min);

  if (numbers.length === 0) return undefined;

  return { in: numbers };
};

export const buildPublicListingsFilterFromQuery = (
  query: any,
): Prisma.inzeratyWhereInput => {
  const where: Prisma.inzeratyWhereInput = {};

  const types = toInFilter(getQueryArray(query, "type"));
  if (types) {
    where.typy_nemovitosti_id = types;
  }

  const price = toRange(query.priceFrom, query.priceTo);
  if (price) {
    where.cena_v_eur = price;
  }

  const size = toRange(query.sizeFrom, query.sizeTo);
  if (size) {
    where.velikost = size;
  }

  const bedrooms = toInFilter(getQueryArray(query, "bedrooms"), 0);
  if (bedrooms) {
    where.loznice = bedrooms;
  }

  const bathrooms = toInFilter(getQueryArray(query, "bathrooms"), 0);
  if (bathrooms) {
    where.koupelny = bathrooms;
  }
  const hideSold = toQueryString(query.hideSold) === "true";

  if (hideSold) {
    where.statusy_id = { not: SOLD_STATUS_ID };
  }
  return where;
};

export const buildOrderBy = (
  sort?: string,
): Prisma.inzeratyOrderByWithRelationInput[] => [
  SORT_MAP[sort as keyof typeof SORT_MAP] ?? SORT_MAP.newest,
  { id: "desc" },
];
