import type { MetadataRoute } from "next";
import { BLOG_POSTS, inferBlogLanguage } from "@/lib/blog-posts";
import { CITY_PAGES_CHECKED_ON } from "@/lib/city-pages";
import { CITY_SLUGS } from "@/lib/constants/city-slugs";
import { CITY_DATA } from "@/lib/city-data";
import { OVERSEAS_CHECKED_ON, OVERSEAS_COUNTRIES } from "@/lib/overseas-countries";
import { FEATURES, featurePath } from "@/lib/features";
import { hasUrduAddress, localizeHref } from "@/lib/i18n/config";
import { IMMIGRATION_CHECKED_ON, REGIONS } from "@/lib/immigration/guide";
import { getSiteUrl } from "@/lib/seo";
import { getListingSitemapEntries } from "@/lib/server/lawyer-listings";
import { getListedPosts } from "@/lib/server/ux4u-articles";
import { BLOG_AUTHOR_PROFILES, getBlogAuthorPath } from "@/lib/blog-authors";

const baseUrl = getSiteUrl();

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const listedPosts = await getListedPosts();
  const blogUrls: MetadataRoute.Sitemap = listedPosts.map((p) => ({
    url: `${baseUrl}/blog/${p.slug}`,
    lastModified: new Date(p.updatedAt ?? p.publishedAt),
    ...(p.translation
      ? {
          alternates: {
            languages: {
              [inferBlogLanguage(p) === "ur" ? "ur-PK" : "en-PK"]: `${baseUrl}/blog/${p.slug}`,
              [inferBlogLanguage(p) === "ur" ? "en-PK" : "ur-PK"]: `${baseUrl}/blog/${p.translation}`,
            },
          },
        }
      : {}),
  }));
  const authorUrls: MetadataRoute.Sitemap = BLOG_AUTHOR_PROFILES.map(
    (author) => ({
      url: `${baseUrl}${getBlogAuthorPath(author)}`,
      lastModified: latestAuthorPostUpdate(author.name),
    }),
  );

  const latestBlogUpdate = [...BLOG_POSTS, ...listedPosts].reduce(
    (latest, post) => {
      const candidate = new Date(post.updatedAt ?? post.publishedAt);
      return candidate > latest ? candidate : latest;
    },
    new Date("2026-01-01"),
  );

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: latestBlogUpdate,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: latestBlogUpdate,
    },
    {
      url: `${baseUrl}/contact`,
    },
    {
      url: `${baseUrl}/privacy`,
    },
    {
      url: `${baseUrl}/security`,
    },
    {
      url: `${baseUrl}/terms`,
    },
    {
      url: `${baseUrl}/secp-company-registration-pakistan`,
    },
    {
      url: `${baseUrl}/for-lawyers`,
    },
    ...["/immigration-lawyers", ...REGIONS.map((region) => `/immigration-lawyers/${region}`), "/for-lawyers/immigration"].map((path) => ({
      url: `${baseUrl}${path}`,
      lastModified: new Date(IMMIGRATION_CHECKED_ON),
    })),
    ...["/features", ...FEATURES.map((feature) => featurePath(feature.slug))].map((path) => ({
      url: `${baseUrl}${path}`,
      lastModified: new Date("2026-12-26"),
    })),
    {
      url: `${baseUrl}/overseas`,
      lastModified: new Date(OVERSEAS_CHECKED_ON),
    },
    ...OVERSEAS_COUNTRIES.map((country) => ({
      url: `${baseUrl}/overseas/${country.slug}`,
      lastModified: new Date(OVERSEAS_CHECKED_ON),
    })),
    {
      url: `${baseUrl}/guides`,
      lastModified: new Date("2026-12-26"),
    },
    {
      url: `${baseUrl}/guides/how-to-file-divorce-pakistan`,
      lastModified: new Date("2026-12-26"),
    },
    {
      url: `${baseUrl}/guides/criminal-bail-application-pakistan`,
      lastModified: new Date("2026-12-26"),
    },
    {
      url: `${baseUrl}/sign-up`,
    },
    ...CITY_SLUGS.map((city) => ({
      url: `${baseUrl}/${city}`,
      lastModified: new Date(CITY_PAGES_CHECKED_ON),
    })),
    {
      url: `${baseUrl}/zakat-calculator`,
    },
    ...Object.keys(CITY_DATA).map((city) => ({
      url: `${baseUrl}/lawyers-in-${city}`,
    })),
  ];

  const listings = await getListingSitemapEntries();
  const listingUrls: MetadataRoute.Sitemap =
    listings.length === 0
      ? []
      : [
          { url: `${baseUrl}/lawyers` },
          ...listings.map((listing) => ({
            url: `${baseUrl}/lawyers/${listing.slug}`,
            lastModified: new Date(listing.updated_at),
          })),
        ];

  return [...staticPages, ...listingUrls, ...blogUrls, ...authorUrls].flatMap(inBothLanguages);
}

/** Lists the Urdu address of a page next to the English one, and links the two. */
function inBothLanguages(entry: MetadataRoute.Sitemap[number]): MetadataRoute.Sitemap {
  const path = entry.url.slice(baseUrl.length) || "/";
  if (!hasUrduAddress(path)) return [entry];
  const urdu = `${baseUrl}${localizeHref(path, "ur")}`;
  const alternates = { languages: { "en-PK": entry.url, "ur-PK": urdu } };
  return [{ ...entry, alternates }, { ...entry, url: urdu, alternates }];
}

function latestAuthorPostUpdate(authorName: string): Date {
  return BLOG_POSTS.filter((post) => post.author === authorName).reduce(
    (latest, post) => {
      const candidate = new Date(post.updatedAt ?? post.publishedAt);
      return candidate > latest ? candidate : latest;
    },
    new Date("2026-01-01"),
  );
}
