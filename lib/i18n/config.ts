import { CITY_SLUGS } from "@/lib/constants/city-slugs";

export const LOCALES = ["en", "ur"] as const;
export type Locale = (typeof LOCALES)[number];

export const LOCALE_COOKIE = "lang";
export const isLocale = (value: unknown): value is Locale => value === "en" || value === "ur";

/**
 * Public pages have their own Urdu address (/ur/lawyers) so search engines can
 * list both languages. An article exists in one language only, so it has one address. Every other page keeps one address and follows the cookie.
 */
const URDU_ADDRESS = new RegExp(
  `^/(?:lawyers|immigration-lawyers|for-lawyers|features|overseas|guides|contact|privacy|security|terms|${CITY_SLUGS.join("|")}|zakat-calculator|secp-company-registration-pakistan)(?:/|$)|^/blog(?:$|/authors/)|^/lawyers-in-[a-z-]+$|^/$`,
);

export const hasUrduAddress = (pathname: string) => URDU_ADDRESS.test(pathname);

/** "/ur/lawyers" -> "/lawyers" */
export const stripLocale = (pathname: string) => pathname.replace(/^\/(?:en|ur)(?=\/|$)/, "") || "/";

/** Adds /ur to links that lead to a page with an Urdu address. */
export function localizeHref(href: string, locale: Locale) {
  if (locale !== "ur" || !href.startsWith("/") || href.startsWith("//")) return href;
  const [, pathname, rest] = /^([^?#]*)(.*)$/.exec(href)!;
  if (!hasUrduAddress(pathname)) return href;
  return `/ur${pathname === "/" ? "" : pathname}${rest}`;
}
