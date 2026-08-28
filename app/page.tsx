import type { Metadata } from "next";
import Link from "next/link";
import { getAllBlogs } from "@/lib/blog-posts";
import { LandingPage } from "@/components/landing/landing-page";
import { BRAND_SEARCH_TERMS, getSiteUrl } from "@/lib/seo";

const baseUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    absolute: "Lawyer Diary – Legal Practice Management for Pakistani Law Firms",
  },
  description:
    "Case management, billing, calendar & hearings. Modern software for law firms and solo practitioners in Pakistan.",
  keywords: [
    ...BRAND_SEARCH_TERMS,
    "law practice management",
    "case management Pakistan",
    "legal billing software",
    "law firm software",
    "advocate management",
  ],
  openGraph: {
    title: "Lawyer Diary – Legal Practice Management for Pakistani Law Firms",
    description:
      "Case management, billing, calendar & hearings. Modern software for law firms and solo practitioners in Pakistan.",
    type: "website",
    url: baseUrl,
    siteName: "Lawyer Diary by UX4U",
    images: [
      {
        url: "/ux4u-logo.png",
        width: 400,
        height: 400,
        alt: "UX4U Logo - Legal Practice Management",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Lawyer Diary – Legal Practice Management for Pakistani Law Firms",
    description:
      "Case management, billing, calendar & hearings. Modern software for law firms and solo practitioners in Pakistan.",
    images: ["/ux4u-logo.png"],
  },
  alternates: {
    canonical: baseUrl,
  },
  robots: {
    index: true,
    follow: true,
  },
  other: {
    "theme-color": "#ffffff",
  },
};

export default function Home() {
  const blogs = getAllBlogs();
  return (
    <>
      <LandingPage />
      <section className="sr-only" aria-label="Latest Articles">
        <h2>Latest Articles</h2>
        <ul>
          {blogs.slice(0, 6).map((blog) => (
            <li key={blog.slug}>
              <Link href={`/blog/${blog.slug}`}>{blog.title}</Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
