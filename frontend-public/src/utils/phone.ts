import { parsePhoneNumberFromString } from "libphonenumber-js";

export function normalizePhonePrefix(value: string): string {
  const cleaned = value.trim().replace(/\s/g, "");

  if (/^\d+$/.test(cleaned)) {
    return `+${cleaned.replace(/^00/, "")}`;
  }

  return cleaned;
}

export function buildFullPhone(prefix: string, phone: string): string {
  const cleanedPhone = phone.trim().replace(/\s/g, "");

  const candidate = cleanedPhone.startsWith("+")
    ? cleanedPhone
    : cleanedPhone.startsWith("00")
      ? `+${cleanedPhone.slice(2)}`
      : `${normalizePhonePrefix(prefix)}${cleanedPhone}`;

  const parsed = parsePhoneNumberFromString(candidate, {
    extract: false,
  });

  return parsed?.isValid() ? parsed.number : candidate;
}
