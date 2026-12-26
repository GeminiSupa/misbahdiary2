import { createHash, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { blocksToHtml } from "@/lib/blog-blocks";
import { getBlogPost } from "@/lib/blog-posts";
import { BLOG_TOPICS } from "@/lib/blog-topics";
import { getSiteUrl } from "@/lib/seo";
import { ARTICLES_TAG } from "@/lib/server/ux4u-articles";
import { supabaseAdminClient } from "@/lib/supabase/admin";

/**
 * Articles sent from the UX4U dashboard. The key opens this route only, and this route touches
 * one table only: ux4u_articles. It never reaches firms, clients, cases or accounts.
 */
export const dynamic = "force-dynamic";

/** The table is not in the generated database types. */
const articles = () => (supabaseAdminClient as unknown as SupabaseClient).from("ux4u_articles");
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** Addresses under /blog that are not articles. */
const RESERVED = ["authors", "free-trial-to-paid-lawyer-diary"];
const TAKEN = "Vakeel Diary already has an article at this web address. Choose another one.";

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });
const digest = (value: string) => createHash("sha256").update(value).digest();

/** A response when the caller may not go on, or null. */
function refusal(request: Request) {
  const key = process.env.CONTENT_API_KEY ?? "";
  if (key.length < 32) return fail("CONTENT_API_KEY is not set on Vakeel Diary, or is shorter than 32 characters.", 503);
  const sent = /^Bearer\s+(.+)$/i.exec(request.headers.get("authorization") ?? "")?.[1]?.trim() ?? "";
  if (!timingSafeEqual(digest(sent), digest(key))) return fail("The content key does not match the one on Vakeel Diary.", 401);
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) return fail("Vakeel Diary has no database key.", 503);
  return null;
}

function databaseFailure(error: { code?: string; message: string }, fallback: string) {
  console.error("[UX4U articles]", error.message);
  const missing = ["PGRST205", "PGRST204", "42P01", "42703"].includes(error.code ?? "");
  return fail(missing ? "Run supabase/migrations/20261229_ux4u_articles.sql in the Vakeel Diary Supabase project first." : fallback, 503);
}

/** Lets UX4U check the connection. */
export async function GET(request: Request) {
  const refused = refusal(request);
  if (refused) return refused;
  const { error } = await articles().select("id, seo_description, topic").limit(1);
  return error ? databaseFailure(error, "Vakeel Diary could not read its articles.") : NextResponse.json({ ok: true });
}

/** Adds the article, or updates it when this id was sent before. */
export async function POST(request: Request) {
  const refused = refusal(request);
  if (refused) return refused;

  const body: unknown = await request.json().catch(() => null);
  const input = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const text = (key: string, max: number) => (typeof input[key] === "string" ? input[key].trim().slice(0, max) : "");
  const id = text("id", 36);
  const title = text("title", 200);
  const slug = text("slug", 90);
  const lang = text("lang", 10) || "en";
  const topic = text("topic", 60) || "practice";
  const image = text("coverUrl", 2000);
  const publishAt = text("publishAt", 40);
  const description = text("excerpt", 600);
  const seoDescription = text("seoDescription", 320);
  const isPublished = input.status === "published";

  if (!UUID.test(id)) return fail("The article id is not valid.", 400);
  if (!title) return fail("The article needs a title.", 400);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return fail("The web address may use only small letters, numbers and hyphens.", 400);
  if (lang !== "en" && lang !== "ur") return fail("Vakeel Diary publishes in English and Urdu only.", 400);
  if (!Object.hasOwn(BLOG_TOPICS, topic)) return fail("Vakeel Diary has no such topic.", 400);
  // The article page can only show covers from hosts listed in next.config.ts.
  if (image && !/^https:\/\/[a-z0-9-]+\.supabase\.co\/\S+$/.test(image)) return fail("Upload the cover image in UX4U. Pictures from other addresses cannot be used as a cover.", 400);
  if (publishAt && !Number.isFinite(Date.parse(publishAt))) return fail("The publishing time is not valid.", 400);
  const content = blocksToHtml(input.blocks, lang);
  if (isPublished && !content) return fail("Write the article before publishing it.", 400);
  if (isPublished && !description && !seoDescription) return fail("Add a short summary first. Vakeel Diary shows it as the quick answer at the top.", 400);
  if (getBlogPost(slug) || RESERVED.includes(slug)) return fail(TAKEN, 409);

  const { data: existing, error: readError } = await articles().select("published_at").eq("id", id).maybeSingle();
  if (readError) return databaseFailure(readError, "Vakeel Diary could not read its articles.");

  // The first publication date stays, so correcting an old article does not move it to the top.
  const now = new Date().toISOString();
  const before = (existing?.published_at as string | null | undefined) ?? null;
  const publishedAt = !isPublished ? before : publishAt ? new Date(publishAt).toISOString() : before && Date.parse(before) <= Date.now() ? before : now;

  const { error } = await articles().upsert({
    id, slug, title, description, content, lang, topic,
    seo_title: text("seoTitle", 120),
    seo_description: seoDescription,
    image_url: image,
    status: isPublished ? "published" : "draft",
    published_at: publishedAt,
    updated_at: now,
  });
  if (error?.code === "23505") return fail(TAKEN, 409);
  if (error) return databaseFailure(error, "Vakeel Diary could not save the article.");

  // The next visitor waits for the new page instead of getting the old one.
  revalidateTag(ARTICLES_TAG, { expire: 0 });
  return NextResponse.json({ ok: true, url: `${getSiteUrl()}/blog/${slug}` });
}

export async function DELETE(request: Request) {
  const refused = refusal(request);
  if (refused) return refused;

  const id = new URL(request.url).searchParams.get("id") ?? "";
  if (!UUID.test(id)) return fail("The article id is not valid.", 400);
  // Already gone is what the caller wanted.
  const { error } = await articles().delete().eq("id", id);
  if (error) return databaseFailure(error, "Vakeel Diary could not delete the article.");
  revalidateTag(ARTICLES_TAG, { expire: 0 });
  return NextResponse.json({ ok: true });
}
