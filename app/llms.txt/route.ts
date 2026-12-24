import { BLOG_POSTS } from "@/lib/blog-posts";
import { OVERSEAS_COUNTRIES } from "@/lib/overseas-countries";
import { BRAND_ALIASES, SITE_NAME, getSiteUrl } from "@/lib/seo";

export const dynamic = "force-static";

/** A plain summary of the public site for AI assistants (llmstxt.org). Facts only, the same ones the pages state. */
export function GET() {
  const base = getSiteUrl();
  const link = (label: string, path: string, note: string) => `- [${label}](${base}${path}): ${note}`;
  const body = [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_NAME} is a free website for advocates in Pakistan. It has two parts: a public directory of lawyers, and a private case diary with hearings, clients, documents and PKR invoices.`,
    "",
    `Also searched for as ${BRAND_ALIASES.join(", ")}.`,
    "",
    "- Advocates register free and can add a public listing. A licence badge is shown only after the bar card has been checked. Listings without a check say so.",
    "- Anyone can search the directory by city, court, practice area and language. No account is needed.",
    "- Clients call, WhatsApp or message the lawyer directly. A message needs a name and an email address or phone number. The site charges clients nothing and takes no commission.",
    "- Nobody can pay for a higher place. The order of lawyers changes every day.",
    "- A listing is not a recommendation. The directory covers advocates enrolled in Pakistan only.",
    "",
    "## Find a lawyer",
    "",
    link("Lawyer directory", "/lawyers", "search by city, court, practice area and language"),
    link("Clients abroad", "/overseas", "how to hire a lawyer in Pakistan from another country"),
    ...OVERSEAS_COUNTRIES.map((c) => link(`From ${c.inText}`, `/overseas/${c.slug}`, "contact steps, call times and power of attorney")),
    "",
    "## For lawyers",
    "",
    link("Register as a lawyer", "/for-lawyers", "how to get a free public listing"),
    link("Case diary", "/", "what the software does"),
    "",
    "## Guides",
    "",
    link("Legal guides", "/guides", "procedures in Pakistan"),
    link("Divorce", "/guides/how-to-file-divorce-pakistan", "talaq and khula steps"),
    link("Bail", "/guides/criminal-bail-application-pakistan", "bail before and after arrest"),
    ...BLOG_POSTS.slice(0, 15).map((post) => link(post.title, `/blog/${post.slug}`, post.description)),
    "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
