export function trimOrNull(value: unknown): string | null {
  if (typeof value !== "string") return null;

  return value.trim() || null;
}

export function requireTrimmedString(value: unknown, field: string): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`Missing or invalid field: ${field}`);
  }

  return value.trim();
}
