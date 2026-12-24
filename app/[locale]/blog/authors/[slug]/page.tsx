import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { JsonLd } from "@/components/seo/json-ld";
import { notFound } from "next/navigation";
import {
  BLOG_AUTHOR_PROFILES,
  getBlogAuthorPath,
  getBlogAuthorProfileBySlug,
} from "@/lib/blog-authors";
import { BLOG_POSTS } from "@/lib/blog-posts";
import { getSiteUrl } from "@/lib/seo";
import { LandingFooter } from "@/components/landing/landing-footer";
import { getT } from "#i18n";
import { localizeMetadata } from "@/lib/i18n/metadata";

type Props = {
  params: Promise<{ slug: string }>;
};

const baseUrl = getSiteUrl();

export function generateStaticParams() {
  return BLOG_AUTHOR_PROFILES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const author = getBlogAuthorProfileBySlug(slug);
  if (!author) return { title: "Author Not Found" };

  const authorUrl = `${baseUrl}${getBlogAuthorPath(author)}`;
  return localizeMetadata({
    title: `${author.name} – Author`,
    description: author.description,
    alternates: { canonical: authorUrl },
    openGraph: {
      title: `${author.name} – Vakeel Diary Author`,
      description: author.description,
      type: "profile",
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Lawyer Diary" }],
      url: authorUrl,
      siteName: "Lawyer Diary",
    },
    robots: { index: true, follow: true },
  });
}

export default async function BlogAuthorPage({ params }: Props) {
  const t = await getT();
  const { slug } = await params;
  const author = getBlogAuthorProfileBySlug(slug);
  if (!author) notFound();

  const posts = BLOG_POSTS.filter((post) => post.author === author.name);
  const authorPath = getBlogAuthorPath(author);
  const authorUrl = `${baseUrl}${authorPath}`;
  const profileLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: authorUrl,
    name: `${author.name} – Author`,
    mainEntity: {
      "@type": "Person",
      name: author.name,
      url: authorUrl,
      jobTitle: author.role,
      description: author.description,
      knowsAbout: author.expertise,
    },
  };
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: baseUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "Blog",
        item: `${baseUrl}/blog`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: author.name,
        item: authorUrl,
      },
    ],
  };

  return (
    <>
      <JsonLd id={`ld-author-${author.slug}`} data={[profileLd, breadcrumbLd]} />
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-16">
        <nav
          aria-label={t("Breadcrumb")}
          className="mb-10 flex flex-wrap items-center gap-2 text-sm text-slate-600"
        >
          <Link href="/" className="hover:text-orange-700">
            {t("Home")}
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/blog" className="hover:text-orange-700">
            {t("Blog")}
          </Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="text-slate-900">
            {author.name}
          </span>
        </nav>

        <header className="rounded-3xl border border-slate-200 bg-linear-to-br from-slate-950 to-slate-800 p-7 text-white shadow-xl sm:p-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <div
              className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-teal-500 text-2xl font-black text-white"
              aria-hidden="true"
            >
              {author.name
                .split(/\s+/)
                .map((part) => part[0])
                .join("")
                .slice(0, 2)}
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-300">
                {t(author.role)}
              </p>
              <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
                {author.name}
              </h1>
              <p className="mt-4 max-w-2xl leading-7 text-slate-200">
                {t(author.description)}
              </p>
            </div>
          </div>
        </header>

        <section className="mt-10" aria-labelledby="expertise-heading">
          <h2 id="expertise-heading" className="text-xl font-bold text-slate-950">
            {t("Topics covered")}
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {author.expertise.map((topic) => (
              <li
                key={topic}
                className="rounded-full border border-teal-700/15 bg-teal-50 px-4 py-2 text-sm font-semibold text-teal-900"
              >
                {t(topic)}
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-12" aria-labelledby="articles-heading">
          <h2 id="articles-heading" className="text-2xl font-black text-slate-950">
            {t("Articles by {0}", [author.name])}
          </h2>
          <ul className="mt-6 space-y-4">
            {posts.map((post) => (
              <li key={post.slug}>
                <Link
                  href={`/blog/${post.slug}`}
                  className="block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-orange-300 hover:shadow-md"
                >
                  <h3 className="text-lg font-bold text-slate-950">
                    {t(post.title)}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {t(post.description)}
                  </p>
                  <time
                    dateTime={post.publishedAt}
                    className="mt-3 block text-xs font-semibold text-slate-500"
                  >
                    {t.date(new Date(post.publishedAt).toLocaleDateString("en-PK", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    }))}
                  </time>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <LandingFooter />
    </>
  );
}
