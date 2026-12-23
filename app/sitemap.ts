import type { MetadataRoute } from "next";
import { BLOG_POSTS } from "@/lib/blog-posts";
import { CITY_DATA } from "@/lib/city-data";
import { getSiteUrl } from "@/lib/seo";
import { BLOG_AUTHOR_PROFILES, getBlogAuthorPath } from "@/lib/blog-authors";

const baseUrl = getSiteUrl();

export default function sitemap(): MetadataRoute.Sitemap {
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

  return [...staticPages, ...blogUrls, ...authorUrls];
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
