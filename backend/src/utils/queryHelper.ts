import { MAX_INT } from "../constants.js";

export const toQueryString = (value: unknown) => {
  const rawValue = Array.isArray(value) ? value[0] : value;
  return typeof rawValue === "string" ? rawValue.trim() : "";
};

export const toNumberFilter = (value: unknown) => {
  const normalized = toQueryString(value).replace(/\s/g, "");
  if (!normalized) return undefined;

  const numberValue = Number(normalized);
  return Number.isSafeInteger(numberValue) &&
    numberValue >= 0 &&
    numberValue <= MAX_INT
    ? numberValue
    : undefined;
};

export const toNumberRangeFilter = (fromValue: unknown, toValue: unknown) => {
  const from = toNumberFilter(fromValue);
  const to = toNumberFilter(toValue);

  if (from === undefined && to === undefined) return undefined;

  return {
    ...(from !== undefined ? { gte: from } : {}),
    ...(to !== undefined ? { lte: to } : {}),
  };
};

export const toNumberOrRangeFilter = (
  exactValue: unknown,
  fromValue: unknown,
  toValue: unknown,
) => {
  const exact = toNumberFilter(exactValue);
  return exact ?? toNumberRangeFilter(fromValue, toValue);
};

export const toNumberList = (value: unknown) => {
  const normalized = toQueryString(value);
  if (!normalized) return [];

  return normalized
    .split(",")
    .map((item) => Number(item))
    .filter((item) => Number.isInteger(item));
};

export const toStringList = (value: unknown) => {
  const normalized = toQueryString(value);
  if (!normalized) return [];

  return normalized
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

export const normalizeArray = (value: unknown): unknown[] => {
  if (!value) return [];

  return Array.isArray(value) ? value : [value];
};

export const toNumberArray = (value: unknown, min = 1): number[] => {
  const arr = normalizeArray(value);

  return arr
    .flatMap((v) =>
      typeof v === "string" && v.includes(",") ? v.split(",") : v,
    )
    .filter((v) => typeof v === "string" && /^\d+$/.test(v.trim()))
    .map(Number)
    .filter((v) => Number.isSafeInteger(v) && v >= min && v <= MAX_INT);
};

export const toValidNumber = (value: unknown): number | undefined => {
  if (typeof value !== "string" && typeof value !== "number") {
    return undefined;
  }

  if (typeof value === "string" && !value.trim()) {
    return undefined;
  }

  const num = Number(value);

  return Number.isSafeInteger(num) && num >= 0 ? num : undefined;
};

export const getQueryArray = (query: any, key: string) => {
  return query[key] ?? query[`${key}[]`];
};
