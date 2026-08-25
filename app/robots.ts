import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo";

const baseUrl = getSiteUrl();

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Private HTML routes carry noindex metadata. APIs do not need crawling.
      disallow: ["/api", "/api/*"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
