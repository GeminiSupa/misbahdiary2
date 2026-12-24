import type { Metadata } from "next";
import { hasUrduAddress, localizeHref, stripLocale } from "@/lib/i18n/config";
import { getT } from "@/lib/i18n/server";
import { getSiteUrl } from "@/lib/seo";

const site = getSiteUrl().replace(/\/$/, "");

function translateTitle<T>(title: T, translate: (text: string) => string): T {
  if (typeof title === "string") return translate(title) as T;
  if (title && typeof title === "object" && "absolute" in title && typeof title.absolute === "string") {
    return { ...title, absolute: translate(title.absolute) };
  }
  return title;
}

/** Translates titles and descriptions, and links each public page to its other language. */
export async function localizeMetadata(metadata: Metadata): Promise<Metadata> {
  const t = await getT();
  const result: Metadata = {
    ...metadata,
    title: translateTitle(metadata.title, (text) => t.msg(text)),
    description: t.msg(metadata.description),
  };

  const canonical = metadata.alternates?.canonical;
  const address = typeof canonical === "string" ? canonical : canonical instanceof URL ? canonical.href : null;
  const path = address ? stripLocale(address.startsWith("http") ? new URL(address).pathname : address) : null;
  const own = path && hasUrduAddress(path) ? `${site}${localizeHref(path, t.locale)}` : null;
  if (path && own) {
    const english = `${site}${path === "/" ? "" : path}`;
    result.alternates = {
      ...metadata.alternates,
      canonical: own,
      languages: { "en-PK": english, "ur-PK": `${site}${localizeHref(path, "ur")}`, "x-default": english },
    };
  }
  if (metadata.openGraph) {
    result.openGraph = {
      ...metadata.openGraph,
      title: translateTitle(metadata.openGraph.title, (text) => t.msg(text)),
      description: t.msg(metadata.openGraph.description),
      ...(own ? { url: own } : {}),
      ...(t.locale === "ur" ? { locale: "ur_PK" } : {}),
    };
  }
  if (metadata.twitter) {
    result.twitter = {
      ...metadata.twitter,
      title: translateTitle(metadata.twitter.title, (text) => t.msg(text)),
      description: t.msg(metadata.twitter.description),
    };
  }
  return result;
}

/** `export const generateMetadata = pageMetadata({ … })` in place of a fixed `metadata` object. */
export const pageMetadata = (metadata: Metadata) => () => localizeMetadata(metadata);
