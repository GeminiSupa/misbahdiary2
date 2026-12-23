export const SITE_NAME = "Lawyer Diary";
export const SITE_PUBLISHER = "UX4U";

/**
 * Common English and Urdu-to-Latin spellings people use when searching for
 * the product. Keep these as entity aliases and natural-language references;
 * they should never be repeated as keyword-stuffed prose.
 */
export const BRAND_ALIASES = [
  "Vakeel Diary",
  "Vakil Diary",
  "Wakil Diary",
  "Lawer Diary",
] as const;

export const BRAND_SEARCH_TERMS = [
  SITE_NAME,
  ...BRAND_ALIASES,
  "lawyer diary Pakistan",
  "vakeel app Pakistan",
  "vakil case management",
  "wakil practice management",
  "law firm software Pakistan",
] as const;

/**
 * Public address of the site, without a trailing slash. NEXT_PUBLIC_SITE_URL
 * wins; otherwise the address Netlify (URL) or Vercel gives the deployment.
 */
export function getSiteUrl(): string {
  // The production address first: VERCEL_URL changes with every deployment.
  const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  const vercel = vercelHost ? `https://${vercelHost}` : undefined;
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.URL ||
    vercel ||
    "http://localhost:3000"
  ).replace(/\/$/, "");
}
