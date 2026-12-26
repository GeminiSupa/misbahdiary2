import "server-only";
import { BLOG_POSTS, getBlogPost, LISTED_POSTS, type BlogPost } from "@/lib/blog-posts";
import { BLOG_TOPICS, type BlogTopic } from "@/lib/blog-topics";

/**
 * Articles written in the UX4U dashboard, next to the ones in lib/blog-posts.ts.
 * Pages stay static. A change from UX4U clears them at once through this tag, and they are also
 * rebuilt every ten minutes so that scheduled articles come out by themselves.
 */
export const ARTICLES_TAG = "ux4u-articles";
const REFRESH_SECONDS = 600;
const LIST_FIELDS = "id,slug,title,seo_title,description,seo_description,image_url,lang,topic,published_at,updated_at";

type Row = Record<string, string | null>;

async function read(query: string): Promise<Row[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return [];
  try {
    const response = await fetch(`${url}/rest/v1/ux4u_articles?${query}`, {
      headers: { apikey: key, authorization: `Bearer ${key}` },
      next: { revalidate: REFRESH_SECONDS, tags: [ARTICLES_TAG] },
    });
    // The table is not there until its migration has been run.
    if (response.status === 404) return [];
    if (!response.ok) throw new Error(`status ${response.status}`);
    return (await response.json()) as Row[];
  } catch (error) {
    console.error("[UX4U articles]", error instanceof Error ? error.message : error);
    // While building there is no older page to keep. Later, failing keeps the page visitors already see.
    if (process.env.NEXT_PHASE === "phase-production-build") return [];
    throw error;
  }
}

function toPost(row: Row): BlogPost & { id: string } {
  const publishedAt = row.published_at ?? "";
  const updatedAt = row.updated_at ?? "";
  return {
    id: row.id ?? "",
    slug: row.slug ?? "",
    title: row.title ?? "",
    seoTitle: row.seo_title || undefined,
    description: row.description || row.seo_description || "",
    seoDescription: row.seo_description || undefined,
    publishedAt,
    // A change on the first day, or before a scheduled day, is not an update.
    updatedAt: updatedAt.slice(0, 10) > publishedAt.slice(0, 10) ? updatedAt : undefined,
    image: row.image_url || "/og-image.png",
    imageAlt: row.title ?? "",
    lang: row.lang === "ur" ? "ur" : "en",
    topic: row.topic && Object.hasOwn(BLOG_TOPICS, row.topic) ? (row.topic as BlogTopic) : "practice",
    content: "",
  };
}

/** Published articles from UX4U, newest first, without their text. */
async function getArticles() {
  const rows = await read(`select=${LIST_FIELDS}&status=eq.published&order=published_at.desc&limit=500`);
  // The code wins if both have an address. The endpoint refuses that, but an article may be added to the code later.
  return rows.map(toPost).filter((post) => post.publishedAt && new Date(post.publishedAt).getTime() <= Date.now() && !getBlogPost(post.slug));
}

/** Everything the blog page, the sitemap and llms.txt list. */
export async function getListedPosts(): Promise<BlogPost[]> {
  return [...LISTED_POSTS, ...(await getArticles())];
}

/** Every article that "Read next" can point to. Built-in articles do without the others when they cannot be read. */
export async function getAllPosts(): Promise<BlogPost[]> {
  return [...BLOG_POSTS, ...(await getArticles().catch(() => []))];
}

/** One article with its text. */
export async function findPost(slug: string): Promise<BlogPost | undefined> {
  const builtIn = getBlogPost(slug);
  if (builtIn) return builtIn;
  // Checked against the list first, so made-up addresses do not each reach the database.
  const article = (await getArticles()).find((post) => post.slug === slug);
  if (!article) return undefined;
  const [row] = await read(`select=content&id=eq.${encodeURIComponent(article.id)}&status=eq.published&limit=1`);
  return row ? { ...article, content: row.content ?? "" } : undefined;
}
