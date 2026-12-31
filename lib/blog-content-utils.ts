/**
 * Prepare CMS-style HTML for the article layout: single page <h1> in the hero,
 * table of contents anchors on <h2>, optional removal of the first in-body <h1>.
 */

export type BlogTocItem = { id: string; text: string };

function slugifyHeading(text: string, index: number): string {
  const base = text
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w\u0600-\u06FF-]/g, "");
  return `${base || "section"}-${index}`;
}

function stripTags(html: string): string {
  return html.replace(/<[^>]+>/g, "").trim();
}

/** Pull plain text from the first <h2>…</h2> in order. */
export function extractH2Toc(html: string): BlogTocItem[] {
  const re = /<h2\b[^>]*>([\s\S]*?)<\/h2>/gi;
  const items: BlogTocItem[] = [];
  let m: RegExpExecArray | null;
  let index = 0;
  while ((m = re.exec(html)) !== null) {
    const text = stripTags(m[1]);
    if (!text) continue;
    items.push({ id: slugifyHeading(text, index), text: plainText(text) });
    index += 1;
  }
  return items;
}

/** Add stable ids to each <h2> in document order (skips h2 that already have id). */
export function injectH2Ids(html: string, toc: BlogTocItem[]): string {
  let i = 0;
  return html.replace(/<h2(\b[^>]*)>/gi, (full, attrs: string) => {
    if (/\bid\s*=/i.test(attrs)) return full;
    const item = toc[i];
    i += 1;
    if (!item) return full;
    return `<h2 id="${item.id}"${attrs}>`;
  });
}

export function stripFirstH1(html: string): string {
  return html.replace(/<h1\b[^>]*>[\s\S]*?<\/h1>/i, "").trim();
}

/**
 * In right-to-left text a code that starts with a number is drawn backwards: "489-F" shows as "F-489".
 * Mark section numbers and citations such as "2022 SCMR 592" in Urdu articles as left-to-right.
 */
export function isolateCodes(html: string): string {
  if (!/\blang="ur"/.test(html)) return html;
  return html
    .split(/(<pre\b[\s\S]*?<\/pre>|<[^>]+>)/)
    .map((part, i) => (i % 2 === 1 ? part : part.replace(/\b(?:[A-Z]{2,} )?\d+(?:-[A-Z]+\b|(?: [A-Z][A-Za-z.]*)+ \d+\b)/g, '<bdi dir="ltr">$&</bdi>')))
    .join("");
}

export function prepareArticleHtml(html: string): {
  html: string;
  toc: BlogTocItem[];
} {
  const withoutH1 = stripFirstH1(html);
  const toc = extractH2Toc(withoutH1);
  const withIds = injectH2Ids(withoutH1, toc);
  return { html: isolateCodes(withIds), toc };
}

/** Minutes to read the article aloud in your head, at 200 words a minute. */
export const readingMinutes = (html: string) => Math.max(1, Math.round(stripTags(html).split(/\s+/).length / 200));

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', nbsp: " " };
const plainText = (html: string) =>
  html.replace(/<[^>]+>/g, "").replace(/&(amp|lt|gt|quot|nbsp);/g, (_, name: string) => ENTITIES[name]).replace(/\s+/g, " ").trim();

/** The questions and answers readers see under "Common Questions", "FAQs" or "عام سوالات", for structured data. */
export function extractBlogFaqs(html: string): { question: string; answer: string }[] {
  const section = /<h2[^>]*>(?:Common Questions|عام سوالات|FAQs?\b[^<]*|Frequently Asked Questions[^<]*)<\/h2>([\s\S]*?)(?=<h2|<hr|$)/i.exec(html)?.[1] ?? "";
  return [...section.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>([\s\S]*?)(?=<h3|$)/g)].map((match) => ({ question: plainText(match[1]), answer: plainText(match[2]) }));
}
