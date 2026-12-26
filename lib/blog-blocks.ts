import type { BlogLanguage } from "@/lib/blog-posts";

/**
 * Turns the blocks written in the UX4U editor into article HTML.
 * The result is put on the page as it is, so every piece of text is escaped here and
 * only the tags written in this file can come out.
 */

const MAX_BLOCKS = 300;
/** `extractBlogFaqs` looks for these headings. */
const FAQ_TITLE: Record<BlogLanguage, string> = { en: "Common Questions", ur: "عام سوالات" };

/** Every attribute below is in double quotes, so an apostrophe is safe and stays readable in the FAQ data. */
const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const escape = (value: string) => value.replace(/[&<>"]/g, (character) => ENTITIES[character]);
const text = (value: unknown, max = 8000) => (typeof value === "string" ? value.replace(/\r\n?/g, "\n").trim().slice(0, max) : "");

/** An address that is safe in a link, or "". */
function linkAddress(value: unknown) {
  const url = text(value, 2000);
  return /^(?:\/(?![/\\])|https?:\/\/|mailto:|tel:)[^\s"'<>\\]*$/i.test(url) ? url : "";
}
const imageAddress = (value: unknown) => (/^(?:\/|https:\/\/)/i.test(linkAddress(value)) ? linkAddress(value) : "");
const anchor = (url: string, label: string) => `<a href="${escape(url)}"${/^https?:/i.test(url) ? ' rel="noopener"' : ""}>${label}</a>`;
const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

/** **bold**, *italic*, [text](address) and bare web addresses. Everything else is plain text. */
function inline(value: string): string {
  const pattern = /\*\*([^*\n]+)\*\*|\*([^*\s](?:[^*\n]*[^*\s])?)\*|\[([^\]\n]+)\]\(([^)\s]+)\)|(https?:\/\/[^\s<>()[\]]*[^\s<>()[\].,!?;:])/g;
  let out = "";
  let last = 0;
  for (const match of value.matchAll(pattern)) {
    out += escape(value.slice(last, match.index));
    if (match[1] !== undefined) out += `<strong>${inline(match[1])}</strong>`;
    else if (match[2] !== undefined) out += `<em>${inline(match[2])}</em>`;
    else if (match[3] !== undefined) {
      const url = linkAddress(match[4]);
      out += url ? anchor(url, escape(match[3])) : escape(match[3]);
    } else {
      const url = linkAddress(match[5]);
      out += url ? anchor(url, escape(hostOf(url))) : escape(match[5]);
    }
    last = match.index + match[0].length;
  }
  return out + escape(value.slice(last));
}

/** Headings carry no links or emphasis. */
const plain = (value: string) => escape(value.replace(/\[([^\]]+)\]\([^)\s]*\)/g, "$1").replace(/\*/g, "").replace(/\s+/g, " ").trim());
const paragraphs = (value: string) => value.split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean).map((part) => `<p>${inline(part).replace(/\n/g, "<br>")}</p>`).join("\n");
const isFaqTitle = (part: string) => /^<h2>(?:faqs?|frequently asked questions|common questions|عام سوالات)<\/h2>$/i.test(part);

export function blocksToHtml(raw: unknown, lang: BlogLanguage): string {
  if (!Array.isArray(raw)) return "";
  const parts: string[] = [];
  /** Where the next question goes. All questions share one section, the one published as FAQ data. */
  let faqEnd = -1;

  for (const item of raw.slice(0, MAX_BLOCKS)) {
    if (!item || typeof item !== "object") continue;
    const block = item as Record<string, unknown>;

    switch (block.type) {
      case "heading": {
        const words = plain(text(block.text, 300));
        if (words) parts.push(block.level === 3 ? `<h3>${words}</h3>` : `<h2>${words}</h2>`);
        break;
      }
      case "paragraph": {
        const words = paragraphs(text(block.text));
        if (words) parts.push(words);
        break;
      }
      case "list": {
        const items = (Array.isArray(block.items) ? block.items : []).map((entry) => text(entry, 1000)).filter(Boolean);
        const tag = block.style === "number" ? "ol" : "ul";
        if (items.length) parts.push(`<${tag}>\n${items.map((entry) => `<li>${inline(entry)}</li>`).join("\n")}\n</${tag}>`);
        break;
      }
      case "quote":
      case "callout": {
        const words = text(block.text, 2000);
        const cite = text(block.cite, 200);
        if (words) parts.push(`<blockquote>${paragraphs(words)}${cite ? `<p>— ${escape(cite)}</p>` : ""}</blockquote>`);
        break;
      }
      case "image": {
        const url = imageAddress(block.url);
        const caption = text(block.caption, 500);
        if (url) parts.push(`<figure><img src="${escape(url)}" alt="${escape(text(block.alt, 300))}" loading="lazy">${caption ? `<figcaption>${escape(caption)}</figcaption>` : ""}</figure>`);
        break;
      }
      case "faq": {
        const question = plain(text(block.question, 300));
        const answer = paragraphs(text(block.answer, 3000));
        if (!question || !answer) break;
        if (faqEnd < 0) {
          if (parts.length && isFaqTitle(parts[parts.length - 1])) parts.pop();
          faqEnd = parts.push(`<h2>${FAQ_TITLE[lang]}</h2>`);
        }
        parts.splice(faqEnd, 0, `<h3>${question}</h3>\n${answer}`);
        faqEnd += 1;
        break;
      }
      case "button": {
        const url = linkAddress(block.url);
        const label = plain(text(block.label, 80));
        if (url && label) parts.push(`<p>${anchor(url, label)}</p>`);
        break;
      }
      case "video": {
        const url = linkAddress(block.url);
        if (/^https:/i.test(url)) parts.push(`<p>${anchor(url, `▶ ${escape(hostOf(url))}`)}</p>`);
        break;
      }
      case "divider":
        parts.push("<hr>");
        break;
    }
  }

  // What follows the questions must not be read as part of the last answer.
  if (faqEnd > 0 && faqEnd < parts.length && !/^<h2>/.test(parts[faqEnd])) parts.splice(faqEnd, 0, "<hr>");
  return parts.join("\n");
}
