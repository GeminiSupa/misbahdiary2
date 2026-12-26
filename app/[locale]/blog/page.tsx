import Link from "@/components/i18n/link";
import { JsonLd } from "@/components/seo/json-ld";
import { PageHero } from "@/components/marketing/blocks";
import { inferBlogLanguage, topicOf, type BlogPost } from "@/lib/blog-posts";
import { BLOG_TOPICS, BLOG_TOPIC_KEYS } from "@/lib/blog-topics";
import { pageMetadata } from "@/lib/i18n/metadata";
import { BRAND_SEARCH_TERMS, SITE_NAME, breadcrumbs, getSiteUrl } from "@/lib/seo";
import { getListedPosts } from "@/lib/server/ux4u-articles";
import { getT, useT } from "#i18n";

const baseUrl = getSiteUrl();
const title = "Legal Blog for Pakistan: Guides for Lawyers and Clients";
const description = "Plain guides to courts and law in Pakistan: cause lists, time limits, bounced cheques, succession, property, police matters, and running a law practice.";

export const generateMetadata = pageMetadata({
  title: { absolute: title },
  description,
  alternates: { canonical: `${baseUrl}/blog` },
  keywords: [...BRAND_SEARCH_TERMS, "Pakistani law blog", "legal guides Pakistan", "advocate resources Pakistan"],
  openGraph: {
    title,
    description,
    url: `${baseUrl}/blog`,
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Lawyer Diary" }],
  },
});

const structuredData = (listed: BlogPost[]) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      name: title,
      description,
      url: `${baseUrl}/blog`,
      isPartOf: { "@type": "WebSite", name: SITE_NAME, url: baseUrl },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: listed.map((post, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: `${baseUrl}/blog/${post.slug}`,
          name: post.title,
        })),
      },
    },
    breadcrumbs(["Blog", "/blog"]),
  ],
});

function PostLink({ post }: { post: BlogPost }) {
  const t = useT();
  const isUrdu = inferBlogLanguage(post) === "ur";
  return (
    <li className="border-t border-border">
      <Link href={`/blog/${post.slug}`} className="group flex h-full flex-col py-5">
        <div lang={isUrdu ? "ur" : "en"} dir={isUrdu ? "rtl" : "ltr"}>
          <h3 className="text-lg font-bold leading-snug group-hover:text-brand-text group-hover:underline">{post.title}</h3>
          <p className="mt-1.5 line-clamp-2 text-base text-muted-foreground">{post.description}</p>
        </div>
        <p className="mt-2 text-[15px] text-muted-foreground">
          <time dateTime={post.updatedAt ?? post.publishedAt}>
            {t.date(new Date(post.updatedAt ?? post.publishedAt).toLocaleDateString("en-PK", { year: "numeric", month: "long", day: "numeric" }))}
          </time>
          {" · "}
          {isUrdu ? t("Urdu") : t("English")}
        </p>
      </Link>
    </li>
  );
}

export default async function BlogPage() {
  const t = await getT();
  const listed = await getListedPosts();
  // Each article is written in one language. The reader's own language comes first, then the newest.
  const posts = [...listed].sort(
    (a, b) =>
      Number(inferBlogLanguage(b) === t.locale) - Number(inferBlogLanguage(a) === t.locale) ||
      (b.updatedAt ?? b.publishedAt).localeCompare(a.updatedAt ?? a.publishedAt),
  );
  return (
    <>
      <JsonLd data={structuredData(listed)} />
      <main>
        <PageHero title="Law in Pakistan, in plain words" intro="Cause lists, time limits, cheques, inheritance, property and police matters, and guides for running a law practice.">
          <Link href="/guides" className="inline-flex min-h-12 items-center justify-center rounded-lg bg-brand px-6 font-semibold text-brand-navy hover:bg-[#ffa02e]">{t("Step-by-step legal guides")}</Link>
          <Link href="/lawyers" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-white/40 px-6 font-semibold text-white hover:bg-white/10">{t("Find a lawyer")}</Link>
        </PageHero>

        <nav aria-label={t("Topics")} className="border-b border-border">
          <ul className="mx-auto flex max-w-5xl flex-wrap gap-2 px-4 py-4 sm:px-6">
            {BLOG_TOPIC_KEYS.map((topic) => (
              <li key={topic}>
                <a href={`#${topic}`} className="inline-flex min-h-11 items-center rounded-full border border-border px-4 font-medium hover:border-brand hover:text-brand-text">{t(BLOG_TOPICS[topic].label)}</a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mx-auto max-w-5xl space-y-14 px-4 py-10 sm:px-6 sm:py-14">
          {BLOG_TOPIC_KEYS.map((topic) => (
            <section key={topic} id={topic} aria-labelledby={`${topic}-title`} className="scroll-mt-20">
              <h2 id={`${topic}-title`} className="text-2xl font-bold sm:text-3xl">{t(BLOG_TOPICS[topic].label)}</h2>
              <p className="mt-1 text-lg text-muted-foreground">{t(BLOG_TOPICS[topic].text)}</p>
              <ul className="mt-5 grid gap-x-10 md:grid-cols-2 lg:grid-cols-3">
                {posts.filter((post) => topicOf(post) === topic).map((post) => <PostLink key={post.slug} post={post} />)}
              </ul>
            </section>
          ))}
        </div>

        <section className="bg-brand text-brand-navy">
          <div className="mx-auto flex max-w-5xl flex-col gap-5 px-4 py-12 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <h2 className="text-2xl font-bold sm:text-3xl">{t("Put your next hearing in it today")}</h2>
            <Link href="/sign-up" className="press inline-flex min-h-14 shrink-0 items-center justify-center rounded-xl bg-brand-navy px-7 text-lg font-semibold text-white hover:bg-[#1a3157]">{t("Create free account")}</Link>
          </div>
        </section>
      </main>
    </>
  );
}
