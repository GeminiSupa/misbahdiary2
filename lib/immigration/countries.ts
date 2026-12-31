/** Where a firm or a listed lawyer can work. Pakistan first; the rest is for immigration lawyers. */
export type Region = "us" | "uk" | "europe";
export type Country = { code: string; name: string; currency: string; zone: string; eu?: true };

export const PAKISTAN: Country = { code: "PK", name: "Pakistan", currency: "PKR", zone: "Asia/Karachi" };
export const USA: Country = { code: "US", name: "United States", currency: "USD", zone: "America/New_York" };
export const UK: Country = { code: "GB", name: "United Kingdom", currency: "GBP", zone: "Europe/London" };

/** eu: bound by the EU asylum procedure rules of June 2026. Denmark stands outside them. */
export const EUROPE: readonly Country[] = [
  { code: "AT", name: "Austria", currency: "EUR", zone: "Europe/Vienna", eu: true },
  { code: "BE", name: "Belgium", currency: "EUR", zone: "Europe/Brussels", eu: true },
  { code: "BG", name: "Bulgaria", currency: "EUR", zone: "Europe/Sofia", eu: true },
  { code: "HR", name: "Croatia", currency: "EUR", zone: "Europe/Zagreb", eu: true },
  { code: "CY", name: "Cyprus", currency: "EUR", zone: "Asia/Nicosia", eu: true },
  { code: "CZ", name: "Czechia", currency: "CZK", zone: "Europe/Prague", eu: true },
  { code: "DK", name: "Denmark", currency: "DKK", zone: "Europe/Copenhagen" },
  { code: "EE", name: "Estonia", currency: "EUR", zone: "Europe/Tallinn", eu: true },
  { code: "FI", name: "Finland", currency: "EUR", zone: "Europe/Helsinki", eu: true },
  { code: "FR", name: "France", currency: "EUR", zone: "Europe/Paris", eu: true },
  { code: "DE", name: "Germany", currency: "EUR", zone: "Europe/Berlin", eu: true },
  { code: "GR", name: "Greece", currency: "EUR", zone: "Europe/Athens", eu: true },
  { code: "HU", name: "Hungary", currency: "HUF", zone: "Europe/Budapest", eu: true },
  { code: "IS", name: "Iceland", currency: "ISK", zone: "Atlantic/Reykjavik" },
  { code: "IE", name: "Ireland", currency: "EUR", zone: "Europe/Dublin", eu: true },
  { code: "IT", name: "Italy", currency: "EUR", zone: "Europe/Rome", eu: true },
  { code: "LV", name: "Latvia", currency: "EUR", zone: "Europe/Riga", eu: true },
  { code: "LT", name: "Lithuania", currency: "EUR", zone: "Europe/Vilnius", eu: true },
  { code: "LU", name: "Luxembourg", currency: "EUR", zone: "Europe/Luxembourg", eu: true },
  { code: "MT", name: "Malta", currency: "EUR", zone: "Europe/Malta", eu: true },
  { code: "NL", name: "Netherlands", currency: "EUR", zone: "Europe/Amsterdam", eu: true },
  { code: "NO", name: "Norway", currency: "NOK", zone: "Europe/Oslo" },
  { code: "PL", name: "Poland", currency: "PLN", zone: "Europe/Warsaw", eu: true },
  { code: "PT", name: "Portugal", currency: "EUR", zone: "Europe/Lisbon", eu: true },
  { code: "RO", name: "Romania", currency: "RON", zone: "Europe/Bucharest", eu: true },
  { code: "SK", name: "Slovakia", currency: "EUR", zone: "Europe/Bratislava", eu: true },
  { code: "SI", name: "Slovenia", currency: "EUR", zone: "Europe/Ljubljana", eu: true },
  { code: "ES", name: "Spain", currency: "EUR", zone: "Europe/Madrid", eu: true },
  { code: "SE", name: "Sweden", currency: "SEK", zone: "Europe/Stockholm", eu: true },
  { code: "CH", name: "Switzerland", currency: "CHF", zone: "Europe/Zurich" },
];

export const ABROAD: readonly Country[] = [USA, UK, ...EUROPE];
export const COUNTRIES: readonly Country[] = [PAKISTAN, ...ABROAD];
export const countryByCode = (code: string | null | undefined) => COUNTRIES.find((country) => country.code === code);
export const countryName = (code: string | null | undefined) => countryByCode(code)?.name ?? code ?? "";
export const regionOf = (code: string): Region => (code === "US" ? "us" : code === "GB" ? "uk" : "europe");
export const countriesIn = (region: Region) => (region === "us" ? [USA] : region === "uk" ? [UK] : EUROPE);

/** Everywhere else the time of the capital is used. */
export const US_ZONES: readonly [zone: string, label: string][] = [
  ["America/New_York", "Eastern Time"],
  ["America/Chicago", "Central Time"],
  ["America/Denver", "Mountain Time"],
  ["America/Phoenix", "Arizona"],
  ["America/Los_Angeles", "Pacific Time"],
  ["America/Anchorage", "Alaska"],
  ["Pacific/Honolulu", "Hawaii"],
  ["America/Puerto_Rico", "Puerto Rico"],
  ["Pacific/Guam", "Guam"],
];

/** The country and zone of someone whose device is set to this time zone, if it is one of ours. */
export function placeOfZone(zone: string) {
  if (US_ZONES.some(([name]) => name === zone)) return { country: USA.code, zone };
  const country = COUNTRIES.find((item) => item.zone === zone);
  return country ? { country: country.code, zone: US_ZONES[0][0] } : null;
}

export const US_STATES = [
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware", "District of Columbia", "Florida",
  "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts",
  "Michigan", "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey", "New Mexico",
  "New York", "North Carolina", "North Dakota", "Ohio", "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina",
  "South Dakota", "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming",
  "Guam", "Northern Mariana Islands", "Puerto Rico", "U.S. Virgin Islands",
] as const;
