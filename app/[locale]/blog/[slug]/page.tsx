import { notFound } from "next/navigation";
import Link from "@/components/i18n/link";
import { JsonLd } from "@/components/seo/json-ld";
import fs from "node:fs";
import path from "node:path";
import {
  getBlogPost,
  getAllBlogSlugs,
  getAllBlogs,
  getLanguageRelatedBlogs,
  getCrossLanguageBlogs,
  inferBlogLanguage,
  getBlogTopic,
  absoluteBlogImageUrl,
  type BlogListItem,
} from "@/lib/blog-posts";
import { extractBlogFaqs, preparePremiumBlogHtml } from "@/lib/blog-content-utils";
import { PremiumBlogArticle } from "@/components/blog/premium-blog-article";
import { LandingFooter } from "@/components/landing/landing-footer";
import { cn } from "@/lib/utils";
import {
  getBlogAuthorPath,
  getBlogAuthorProfileByName,
} from "@/lib/blog-authors";
import { getSiteUrl } from "@/lib/seo";
import { getT, useT } from "#i18n";

const baseUrl = getSiteUrl();

type Props = {
  params: Promise<{ slug: string }>;
};

const INTERNAL_PHRASE_PATTERNS = [
  {
    phrase: "case management system",
    routes: ["/blog/digital-lawyer-diary-pakistan"],
  },
  {
    phrase: "client management system",
    routes: ["/blog/client-management-pakistani-law-firms"],
  },
  {
    phrase: "legal document management",
    routes: ["/blog/data-security-backup-legal-practices"],
  },
  {
    phrase: "court hearings",
    routes: ["/blog/manage-court-hearings-calendar-pakistan"],
  },
  {
    phrase: "law firm software",
    routes: ["/blog/solo-practitioners-pakistan-legal-software"],
  },
] as const;

const AVAILABLE_ROUTES = getAvailableRoutes();

function getAvailableRoutes(): Set<string> {
  const routes = new Set<string>([
    "/",
    ...getAllBlogSlugs().map((slug) => `/blog/${slug}`),
  ]);
  const appDir = path.join(process.cwd(), "app");

  if (!fs.existsSync(appDir)) {
    return routes;
  }

  const walk = (currentDir: string, segments: string[]) => {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });

    const hasPage = entries.some(
      (entry) =>
        entry.isFile() &&
        ["page.tsx", "page.ts", "page.jsx", "page.js"].includes(entry.name),
    );

    if (hasPage) {
      routes.add(segments.length === 0 ? "/" : `/${segments.join("/")}`);
    }

    for (const entry of entries) {
      if (!entry.isDirectory()) continue;

      const segment = entry.name;
      const absolutePath = path.join(currentDir, segment);

      if (segment.startsWith("[")) continue;

      if (segment.startsWith("(") && segment.endsWith(")")) {
        walk(absolutePath, segments);
        continue;
      }

      walk(absolutePath, [...segments, segment]);
    }
  };

  walk(appDir, []);
  return routes;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getContextualLinkMap(
  availableRoutes: Set<string>,
): Array<{ phrase: string; href: string }> {
  const links: Array<{ phrase: string; href: string }> = [];

  for (const pattern of INTERNAL_PHRASE_PATTERNS) {
    const href = pattern.routes.find((route) =>
      availableRoutes.has(route),
    );

    if (href) {
      links.push({ phrase: pattern.phrase, href });
    }
  }

  return links;
}

const CONTEXTUAL_LINKS = getContextualLinkMap(AVAILABLE_ROUTES);

function injectContextualLinks(content: string, maxLinks = 5): string {
  if (CONTEXTUAL_LINKS.length === 0) return content;

  let inserted = 0;
  const anchorPattern = /(<a\b[^>]*>[\s\S]*?<\/a>)/gi;
  const parts = content.split(anchorPattern);

  return parts
    .map((part) => {
      if (inserted >= maxLinks) return part;
      if (/^<a\b/i.test(part)) return part;

      return part.replace(/>([^<]+)</g, (segment, text: string) => {
        if (inserted >= maxLinks) return segment;

        let updated = text;

        for (const link of CONTEXTUAL_LINKS) {
          if (inserted >= maxLinks) break;

          const regex = new RegExp(`\\b${escapeRegExp(link.phrase)}\\b`, "i");
          if (!regex.test(updated)) continue;

          updated = updated.replace(
            regex,
            (match) => `<a href="${link.href}">${match}</a>`,
          );
          inserted += 1;
        }

        return `>${updated}<`;
      });
    })
    .join("");
}

export async function generateStaticParams() {
  return getAllBlogSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return { title: "Post Not Found" };
  const language = inferBlogLanguage(post);
  const authorProfile = getBlogAuthorProfileByName(post.author);
  const authorUrl = authorProfile
    ? `${baseUrl}${getBlogAuthorPath(authorProfile)}`
    : undefined;
  // WhatsApp, Facebook and LinkedIn do not show SVG pictures.
  const shareImage = absoluteBlogImageUrl(
    post.image.endsWith(".svg") ? "/og-image.png" : post.image,
    baseUrl,
  );
  return {
    // Google cuts titles at about 60 characters, so long ones go without the site name.
    title: post.title.length > 45 ? { absolute: post.title } : post.title,
    description: post.description,
    keywords: post.keywords,
    authors: post.author
      ? [{ name: post.author, ...(authorUrl ? { url: authorUrl } : {}) }]
      : [{ name: "Lawyer Diary", url: baseUrl }],
    alternates: {
      canonical: `${baseUrl}/blog/${post.slug}`,
      ...(post.translation
        ? {
            languages: {
              [language === "ur" ? "ur-PK" : "en-PK"]: `${baseUrl}/blog/${post.slug}`,
              [language === "ur" ? "en-PK" : "ur-PK"]: `${baseUrl}/blog/${post.translation}`,
            },
          }
        : {}),
    },
    robots: { index: true, follow: true },
    openGraph: {
      title: `${post.title} | Lawyer Diary Blog`,
      description: post.description,
      url: `${baseUrl}/blog/${post.slug}`,
      type: "article",
      siteName: "Lawyer Diary",
      locale: language === "ur" ? "ur_PK" : "en_PK",
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt ?? post.publishedAt,
      authors: authorUrl ? [authorUrl] : post.author ? [post.author] : undefined,
      images: [
        {
          url: shareImage,
          width: 1200,
          height: 630,
          alt: post.imageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${post.title} | Lawyer Diary Blog`,
      description: post.description,
      images: [shareImage],
    },
  };
}

function SeoInternalLinks({
  relatedBlogs,
  crossLanguageBlogs,
  language,
  className,
}: {
  relatedBlogs: BlogListItem[];
  crossLanguageBlogs: BlogListItem[];
  language: "ur" | "en";
  className?: string;
}) {
  const t = useT();
  const crossLanguageLabel = language === "en" ? "Read in Urdu" : "Read in English";

  if (relatedBlogs.length === 0 && crossLanguageBlogs.length === 0) return null;

  return (
    <aside
      className={cn(
        "mt-10 rounded-xl border border-black/10 bg-black/3 p-4 sm:mt-12 sm:p-6",
        className,
      )}
    >
      {relatedBlogs.length > 0 && (<>
          <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-black/60 sm:text-sm">
            {t("Related Articles")}
          </h3>
          <ul className="space-y-3">
            {relatedBlogs.map((blog) => (
              <li key={blog.slug}>
                <Link
                  href={`/blog/${blog.slug}`}
                  className="block py-1 text-sm font-medium text-slate-800 transition hover:text-[#f97316] sm:text-base"
                >
                  {blog.title}
                </Link>
              </li>
            ))}
          </ul>
        </>)}

      {crossLanguageBlogs.length > 0 && (<>
          <h3 className="mb-4 mt-8 text-xs font-semibold uppercase tracking-wider text-black/60 sm:text-sm">
            {crossLanguageLabel}
          </h3>
          <ul className="space-y-3">
            {crossLanguageBlogs.map((blog) => (
              <li key={blog.slug}>
                <Link
                  href={`/blog/${blog.slug}`}
                  className="block py-1 text-sm font-medium text-slate-800 transition hover:text-[#f97316] sm:text-base"
                >
                  {blog.title}
                </Link>
              </li>
            ))}
          </ul>
        </>)}
    </aside>
  );
}

export default async function BlogPostPage({ params }: Props) {
  const t = await getT();
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  const allBlogs = getAllBlogs();
  const currentBlog = allBlogs.find((blog) => blog.slug === slug);
  const language = currentBlog?.language ?? inferBlogLanguage(post);
  const relatedBlogs = getLanguageRelatedBlogs(slug, 3, 5);
  const crossLanguageBlogs = getCrossLanguageBlogs(slug, 2).filter((blog) => blog.slug !== post.translation);
  const linkedContent = injectContextualLinks(post.content.trim(), 5);
  const { html: premiumHtml, toc } = preparePremiumBlogHtml(linkedContent);
  const faqs = extractBlogFaqs(post.content);
  const badgeLabel =
    post.badgeLabel ?? `Insights ${new Date(post.publishedAt).getFullYear()}`;
  const authorLabel = post.author ?? "Lawyer Diary";
  const authorProfile = getBlogAuthorProfileByName(post.author);
  const authorPath = authorProfile
    ? getBlogAuthorPath(authorProfile)
    : undefined;

  const postUrl = `${baseUrl}/blog/${post.slug}`;
  const authorUrl = authorPath ? `${baseUrl}${authorPath}` : undefined;
  const isOrganizationAuthor =
    !post.author || ["Lawyer Diary", "Vakeel Diary"].includes(post.author);
  const blogPostingLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    image: [absoluteBlogImageUrl(post.image, baseUrl)],
    datePublished: post.publishedAt,
    dateModified: post.updatedAt ?? post.publishedAt,
    isAccessibleForFree: true,
    inLanguage: language === "ur" ? "ur-PK" : "en-PK",
    articleSection: getBlogTopic(post.title),
    ...(post.keywords?.length ? { keywords: post.keywords.join(", ") } : {}),
    author: isOrganizationAuthor
      ? {
          "@type": "Organization",
          name: post.author ?? "Lawyer Diary",
          url: baseUrl,
        }
      : {
          "@type": "Person",
          name: post.author,
          ...(authorUrl ? { url: authorUrl } : {}),
        },
    publisher: {
      "@type": "Organization",
      name: "UX4U",
      logo: {
        "@type": "ImageObject",
        url: `${baseUrl}/ux4u-logo.png`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": postUrl,
    },
  };
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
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
        name: post.title,
        item: postUrl,
      },
    ],
  };

  return (
    <>
      <JsonLd translate={false} id={`ld-blog-${post.slug}`} data={[blogPostingLd, breadcrumbLd, ...(faqs.length ? [faqLd] : [])]} />
      <main>
        <PremiumBlogArticle
          title={post.title}
          description={post.description}
          publishedAt={post.publishedAt}
          authorLabel={authorLabel}
          authorHref={authorPath}
          badgeLabel={badgeLabel}
          heroImageSrc={post.image}
          heroImageAlt={post.imageAlt}
          toc={toc}
          contentHtml={premiumHtml}
          postUrl={postUrl}
          translationHref={post.translation ? `/blog/${post.translation}` : undefined}
          dir={language === "ur" ? "rtl" : "ltr"}
          lang={language === "ur" ? "ur-PK" : "en-PK"}
        >
          <SeoInternalLinks
            relatedBlogs={relatedBlogs}
            crossLanguageBlogs={crossLanguageBlogs}
            language={language}
            className="mt-0 rounded-4xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8"
          />
        </PremiumBlogArticle>
      </main>
      <LandingFooter />
    </>
  );
}
