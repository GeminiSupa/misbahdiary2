import { notFound } from "next/navigation";
import { BlogArticle } from "@/components/blog/blog-article";
import { JsonLd } from "@/components/seo/json-ld";
import { getBlogAuthorPath, getBlogAuthorProfileByName } from "@/lib/blog-authors";
import { extractBlogFaqs, prepareArticleHtml, readingMinutes } from "@/lib/blog-content-utils";
import { addArticleLinks } from "@/lib/blog-links";
import { absoluteBlogImageUrl, getAllBlogSlugs, getRelatedPosts, inferBlogLanguage, shortTitle, topicOf } from "@/lib/blog-posts";
import { BLOG_TOPICS } from "@/lib/blog-topics";
import { SITE_NAME, SITE_PUBLISHER, breadcrumbs, faqPage, getSiteUrl } from "@/lib/seo";
import { findPost, getAllPosts } from "@/lib/server/ux4u-articles";

const baseUrl = getSiteUrl();

type Props = {
  params: Promise<{ slug: string }>;
};

/** WhatsApp, Facebook, LinkedIn and Google do not use SVG pictures. */
const shareImageOf = (image: string) => absoluteBlogImageUrl(image.endsWith(".svg") ? "/og-image.png" : image, baseUrl);

/** Only the built-in articles. Pages of articles from UX4U are made on their first visit. */
export async function generateStaticParams() {
  return getAllBlogSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const post = await findPost(slug);
  if (!post) return { title: "Post Not Found" };
  const language = inferBlogLanguage(post);
  const authorProfile = getBlogAuthorProfileByName(post.author);
  const authorUrl = authorProfile
    ? `${baseUrl}${getBlogAuthorPath(authorProfile)}`
    : undefined;
  const shareImage = shareImageOf(post.image);
  const title = shortTitle(post);
  const description = post.seoDescription ?? post.description;
  return {
    // Google cuts titles at about 60 characters, so long ones go without the site name.
    title: title.length > 45 ? { absolute: title } : title,
    description,
    keywords: post.keywords,
    authors: post.author
      ? [{ name: post.author, ...(authorUrl ? { url: authorUrl } : {}) }]
      : [{ name: "Lawyer Diary", url: baseUrl }],
    alternates: {
      canonical: `${baseUrl}${post.canonicalPath ?? `/blog/${post.slug}`}`,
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
      title,
      description,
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
      title,
      description,
      images: [shareImage],
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await findPost(slug);
  if (!post) notFound();

  const isUrdu = inferBlogLanguage(post) === "ur";
  const topic = topicOf(post);
  const content = post.content.trim();
  const { html, toc } = prepareArticleHtml(addArticleLinks(content, `/blog/${slug}`));
  const faqs = extractBlogFaqs(content);
  const authorProfile = getBlogAuthorProfileByName(post.author);
  const authorPath = authorProfile ? getBlogAuthorPath(authorProfile) : undefined;
  const postUrl = `${baseUrl}/blog/${slug}`;
  const isOrganizationAuthor = !post.author || ["Lawyer Diary", "Vakeel Diary"].includes(post.author);

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${postUrl}#article`,
        headline: shortTitle(post),
        ...(post.seoTitle ? { alternativeHeadline: post.title } : {}),
        description: post.description,
        image: [shareImageOf(post.image)],
        datePublished: post.publishedAt,
        dateModified: post.updatedAt ?? post.publishedAt,
        isAccessibleForFree: true,
        inLanguage: isUrdu ? "ur-PK" : "en-PK",
        articleSection: BLOG_TOPICS[topic].label,
        ...(post.keywords?.length ? { keywords: post.keywords.join(", ") } : {}),
        author: isOrganizationAuthor
          ? { "@type": "Organization", name: post.author ?? SITE_NAME, url: baseUrl }
          : { "@type": "Person", name: post.author, ...(authorPath ? { url: `${baseUrl}${authorPath}` } : {}) },
        publisher: { "@type": "Organization", name: SITE_PUBLISHER, logo: { "@type": "ImageObject", url: `${baseUrl}/ux4u-logo.png` } },
        mainEntityOfPage: { "@type": "WebPage", "@id": postUrl },
      },
      breadcrumbs(["Blog", "/blog"], [shortTitle(post), `/blog/${slug}`]),
      ...(faqs.length ? [faqPage(faqs)] : []),
    ],
  };

  return (
    <>
      <JsonLd translate={false} id={`ld-blog-${slug}`} data={structuredData} />
      <main>
        <BlogArticle
          title={post.title}
          description={post.description}
          publishedAt={post.publishedAt}
          updatedAt={post.updatedAt}
          minutes={readingMinutes(content)}
          topic={topic}
          topicLabel={BLOG_TOPICS[topic].label}
          authorLabel={post.author ?? SITE_NAME}
          authorHref={authorPath}
          image={post.image}
          imageAlt={post.imageAlt}
          toc={toc}
          contentHtml={html}
          postUrl={postUrl}
          translationHref={post.translation ? `/blog/${post.translation}` : undefined}
          related={getRelatedPosts(post, await getAllPosts()).map((item) => ({ href: `/blog/${item.slug}`, title: item.title, description: item.description }))}
          isUrdu={isUrdu}
        />
      </main>
    </>
  );
}
