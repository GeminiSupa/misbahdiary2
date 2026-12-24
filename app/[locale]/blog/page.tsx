import Image from "next/image";
import Link from "@/components/i18n/link";
import { BLOG_POSTS } from "@/lib/blog-posts";
import { LandingFooter } from "@/components/landing/landing-footer";
import { BRAND_SEARCH_TERMS, getSiteUrl } from "@/lib/seo";
import { useT } from "#i18n";
import { pageMetadata } from "@/lib/i18n/metadata";

const baseUrl = getSiteUrl();

export const generateMetadata = pageMetadata({
  title: "Blog – Guides for Pakistani Advocates",
  description:
    "Practical guides on e-filing, invoicing, court management, and legal practice for law firms in Pakistan. From Lawyer Diary.",
  alternates: {
    canonical: `${baseUrl}/blog`,
  },
  keywords: [
    ...BRAND_SEARCH_TERMS,
    "Pakistani law blog",
    "legal guides Pakistan",
    "advocate resources Pakistan",
  ],
  openGraph: {
    title: "Blog – Guides for Pakistani Advocates | Lawyer Diary",
    description:
      "Practical guides on e-filing, invoicing, court management, and legal practice for law firms in Pakistan. From Lawyer Diary.",
    url: `${baseUrl}/blog`,
    type: "website",
    images: [
      {
        url: "/images/blog/online.svg",
        width: 1200,
        height: 630,
        alt: "Lawyer Diary blog guides for Pakistani advocates",
      },
    ],
  },
});

export default function BlogPage() {
  const t = useT();
  // Each article is written in one language. The reader's own language comes first.
  const isUrdu = (title: string) => /[\u0600-\u06ff]/.test(title);
  const posts = t.locale === "ur" ? [...BLOG_POSTS].sort((a, b) => Number(isUrdu(b.title)) - Number(isUrdu(a.title))) : BLOG_POSTS;
  return (
    <>
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <header className="mb-10 sm:mb-14">
          <h1 className="text-2xl font-bold text-black sm:text-3xl md:text-4xl">
            {t("Blog & Guides")}
          </h1>
          <p className="mt-2 text-base text-slate-700 sm:text-lg">
            {t("Practical guides for Pakistani advocates—e-filing, billing, court management, and more.")}
          </p>
        </header>

        <ul className="space-y-6 sm:space-y-8">
          {posts.map((post) => (
            <li
              key={post.slug}
              className="group flex flex-col overflow-hidden rounded-xl border border-black/10 bg-white transition hover:border-[#f97316]/30 hover:shadow-md sm:flex-row"
            >
              <Link href={`/blog/${post.slug}`} className="contents">
                <div className="relative h-40 w-full shrink-0 sm:h-36 sm:w-48">
                  <Image
                    src={post.image}
                    alt={post.imageAlt}
                    fill
                    className="object-contain bg-white/80 p-3 transition group-hover:scale-105"
                    sizes="(max-width: 640px) 100vw, 192px"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-center p-4 sm:p-5">
                  <h2 lang={isUrdu(post.title) ? "ur" : "en"} dir="auto" className="text-start text-lg font-semibold text-black transition group-hover:text-[#f97316] sm:text-xl">
                    {post.title}
                  </h2>
                  <p lang={isUrdu(post.description) ? "ur" : "en"} dir="auto" className="mt-1.5 line-clamp-2 text-sm text-slate-700 sm:text-base">
                    {post.description}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2 text-xs text-slate-600 sm:text-sm">
                    <time dateTime={post.publishedAt}>
                      {t.date(new Date(post.publishedAt).toLocaleDateString("en-PK", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      }))}
                    </time>
                    <span aria-hidden="true">•</span>
                    <span>{isUrdu(post.title) ? t("Urdu") : t("English")}</span>
                    {post.author && <span aria-hidden="true">•</span>}
                    {post.author && <span>{post.author}</span>}
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-12 rounded-xl border border-black/10 bg-linear-to-br from-black/5 to-black/2 p-6 text-center sm:mt-16 sm:p-8">
          <p className="mb-4 text-base font-medium text-black sm:text-lg">
            {t("Ready to streamline your practice?")}
          </p>
          <Link
            href="/sign-up"
            className="inline-flex min-h-[44px] min-w-[140px] items-center justify-center rounded-lg bg-[#f97316] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#ea580c] active:scale-[0.98]"
          >
            {t("Start Lawyer Diary Free")}
          </Link>
        </div>
      </main>
      <LandingFooter />
    </>
  );
}
