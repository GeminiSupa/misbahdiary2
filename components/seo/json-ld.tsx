import { hasUrduAddress, localizeHref } from "@/lib/i18n/config";
import type { Translator } from "@/lib/i18n/translate";
import { getSiteUrl } from "@/lib/seo";
import { useT } from "#i18n";

const TEXT_KEYS = new Set(["name", "headline", "description", "text"]);
const PAGE_KEYS = new Set(["url", "item"]);

/** Questions, titles and page addresses must match what the reader sees on the page. */
function inPageLanguage(value: unknown, t: Translator, key = ""): unknown {
  if (Array.isArray(value)) return value.map((entry) => inPageLanguage(entry, t, key));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([name, entry]) => [name, inPageLanguage(entry, t, name)]));
  }
  if (typeof value !== "string") return value;
  if (TEXT_KEYS.has(key)) return t.msg(value);
  if (key === "inLanguage") return "ur-PK";
  if (PAGE_KEYS.has(key) && value.startsWith(getSiteUrl())) {
    const path = value.slice(getSiteUrl().length);
    if (path && hasUrduAddress(path)) return `${getSiteUrl()}${localizeHref(path, "ur")}`;
  }
  return value;
}

/** Structured data written into the page's HTML, so search engines see it without running scripts. */
export function JsonLd({ id, data, translate = true }: { id?: string; data: unknown; translate?: boolean }) {
  const t = useT();
  const content = translate && t.locale === "ur" ? inPageLanguage(data, t) : data;
  return (
    <script
      id={id}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(content).replace(/</g, "\\u003c") }}
    />
  );
}
