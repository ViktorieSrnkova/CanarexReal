import { MAX_INT } from "../constants.js";

export function parsePublicId(value: unknown): number | null {
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
    return null;
  }

  const id = Number(value);

  if (!Number.isSafeInteger(id) || id > MAX_INT) {
    return null;
  }

  return id;
}
