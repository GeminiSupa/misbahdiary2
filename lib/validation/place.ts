import { z } from "zod";
import { COUNTRIES, US_ZONES, countryByCode } from "@/lib/immigration/countries";

/** The country decides the currency and, outside the USA, the time zone. */
export const placeFields = {
  country: z.string().refine((code) => COUNTRIES.some((country) => country.code === code), "Choose your country"),
  zone: z.string().max(60).optional(),
};

export function placeColumns(code: string, zone?: string) {
  const country = countryByCode(code)!;
  return {
    country: country.code,
    currency: country.currency,
    timezone: country.code === "US" && US_ZONES.some(([name]) => name === zone) ? zone! : country.zone,
  };
}
