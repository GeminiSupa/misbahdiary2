/** Cities with their own page for advocates, such as /lahore. Kept apart from the text because every page loads this list. */
export const CITY_SLUGS = [
  "lahore", "karachi", "islamabad", "rawalpindi", "faisalabad", "multan", "gujranwala", "sialkot",
  "bahawalpur", "sargodha", "peshawar", "abbottabad", "quetta", "hyderabad", "sukkur",
] as const;

export type CitySlug = (typeof CITY_SLUGS)[number];

/** "lahore" -> "Lahore" */
export const cityName = (slug: CitySlug) => slug[0].toUpperCase() + slug.slice(1);
