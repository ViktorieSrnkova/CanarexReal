import { z } from "zod";

const reverseGeocodeResponseSchema = z.object({
  display_name: z.string().min(1),

  address: z.object({
    road: z.string().optional(),
    house_number: z.string().optional(),
    city: z.string().optional(),
    town: z.string().optional(),
    village: z.string().optional(),
    hamlet: z.string().optional(),
    state: z.string().optional(),
    country: z.string().optional(),
    postcode: z.string().optional(),
  }),
});

export async function reverseGeocode(lat: number, lon: number) {
  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lon) ||
    lat < -90 ||
    lat > 90 ||
    lon < -180 ||
    lon > 180
  ) {
    throw new Error("Invalid coordinates");
  }

  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`;
  const contactEmail = process.env.NOMINATIM_EMAIL?.trim();
  const res = await fetch(url, {
    headers: {
      "User-Agent": contactEmail
        ? `canarex-real-estate-app/1.0 (contact: ${contactEmail})`
        : "canarex-real-estate-app/1.0",
      "Accept-Language": "en",
    },
    signal: AbortSignal.timeout(10000),
  });

  if (!res.ok) {
    console.error("Nominatim error response:", res.status);
    throw new Error("Reverse geocoding failed");
  }

  const data = await res.json();

  const result = reverseGeocodeResponseSchema.safeParse(data);

  if (!result.success) {
    console.error("Invalid Nominatim response:", result.error.issues);

    throw new Error("Invalid reverse geocoding response");
  }

  const addr = result.data.address;

  return {
    street: addr.road,
    houseNumber: addr.house_number,
    city: addr.city || addr.town || addr.village || addr.hamlet,
    state: addr.state,
    country: addr.country,
    postcode: addr.postcode,
    label: result.data.display_name,
  };
}
