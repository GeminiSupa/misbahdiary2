import localFont from "next/font/local";

/** The typeface of the public pages. */
export const landingFont = localFont({
  src: "../../app/fonts/schibsted-grotesk-latin-wght-normal.woff2",
  weight: "400 900",
  variable: "--font-landing",
  display: "swap",
});
