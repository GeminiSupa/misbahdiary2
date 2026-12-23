import type { MetadataRoute } from "next";
import { BRAND_COLORS } from "@/lib/brand-mark";
import { SITE_NAME } from "@/lib/seo";

/** Lets lawyers add the app to their phone's home screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: SITE_NAME,
    description: "Cases, hearings, clients and PKR billing for advocates in Pakistan.",
    id: "/dashboard",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    background_color: BRAND_COLORS.navy,
    theme_color: BRAND_COLORS.navy,
    lang: "en-PK",
    categories: ["business", "productivity"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Today's hearings", url: "/calendar" },
      { name: "Cases", url: "/cases" },
      { name: "Clients", url: "/clients" },
    ],
  };
}
