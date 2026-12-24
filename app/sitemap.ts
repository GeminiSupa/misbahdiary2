import type { MetadataRoute } from "next";
import { BLOG_POSTS } from "@/lib/blog-posts";
import { CITY_DATA } from "@/lib/city-data";
import { OVERSEAS_CHECKED_ON, OVERSEAS_COUNTRIES } from "@/lib/overseas-countries";
import { getSiteUrl } from "@/lib/seo";
import { getListingSitemapEntries } from "@/lib/server/lawyer-listings";
import { BLOG_AUTHOR_PROFILES, getBlogAuthorPath } from "@/lib/blog-authors";

const baseUrl = getSiteUrl();

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const blogUrls: MetadataRoute.Sitemap = BLOG_POSTS.map((p) => ({
    url: `${baseUrl}/blog/${p.slug}`,
    lastModified: new Date(p.updatedAt ?? p.publishedAt),
  }));
  const authorUrls: MetadataRoute.Sitemap = BLOG_AUTHOR_PROFILES.map(
    (author) => ({
      url: `${baseUrl}${getBlogAuthorPath(author)}`,
      lastModified: latestAuthorPostUpdate(author.name),
    }),
  );

  const latestBlogUpdate = BLOG_POSTS.reduce(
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
      url: `${baseUrl}/terms`,
    },
    {
      url: `${baseUrl}/secp-company-registration-pakistan`,
    },
    {
      url: `${baseUrl}/services/secp-registration`,
    },
    {
      url: `${baseUrl}/for-lawyers`,
    },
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
    },
    {
      url: `${baseUrl}/guides/how-to-file-divorce-pakistan`,
    },
    {
      url: `${baseUrl}/guides/criminal-bail-application-pakistan`,
    },
    {
      url: `${baseUrl}/lahore`,
    },
    {
      url: `${baseUrl}/karachi`,
    },
    {
      url: `${baseUrl}/islamabad`,
    },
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

  return [...staticPages, ...listingUrls, ...blogUrls, ...authorUrls];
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
