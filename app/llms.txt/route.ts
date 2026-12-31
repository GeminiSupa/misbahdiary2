import { COMPARISON_PATH, HOW_TO_PATH, topicOf } from "@/lib/blog-posts";
import type { BlogTopic } from "@/lib/blog-topics";
import { CITY_PAGES } from "@/lib/city-pages";
import { FEATURES, featurePath } from "@/lib/features";
import { GUIDES, REGIONS } from "@/lib/immigration/guide";
import { OVERSEAS_COUNTRIES } from "@/lib/overseas-countries";
import { BRAND_ALIASES, SITE_NAME, getSiteUrl } from "@/lib/seo";
import { getListedPosts } from "@/lib/server/ux4u-articles";

export const dynamic = "force-static";

/** A plain summary of the public site for AI assistants (llmstxt.org). Facts only, the same ones the pages state. */
export async function GET() {
  const listed = await getListedPosts();
  const base = getSiteUrl();
  const link = (label: string, path: string, note: string) => `- [${label}](${base}${path}): ${note}`;
  const articles = (...topics: BlogTopic[]) =>
    listed.filter((post) => topics.includes(topicOf(post))).map((post) => link(post.title, `/blog/${post.slug}`, post.description));
  const body = [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_NAME} is a free website for advocates in Pakistan. It has two parts: a public directory of lawyers, and a private case diary with hearings, clients, documents, PKR invoices, accounts, payroll, online signing and payment links. It works in English and Urdu.`,
    "",
    `Also searched for as ${BRAND_ALIASES.join(", ")}.`,
    "",
    "- Advocates register free and can add a public listing. A licence badge is shown only after the bar card has been checked. Listings without a check say so.",
    "- Anyone can search the directory by city, court, practice area and language. No account is needed.",
    "- Clients call, WhatsApp or message the lawyer directly. A message needs a name and an email address or phone number. The site charges clients nothing and takes no commission.",
    "- Nobody can pay for a higher place. The order of lawyers changes every day.",
    "- A listing is not a recommendation. The main directory covers advocates enrolled in Pakistan. A separate one covers immigration and asylum lawyers licensed in the USA, the UK and Europe.",
    "",
    "## Find a lawyer",
    "",
    link("Lawyer directory", "/lawyers", "search by city, court, practice area and language"),
    link("Immigration and asylum lawyers", "/immigration-lawyers", "lawyers licensed in the USA, the UK and Europe, by language, fee and kind of case"),
    ...REGIONS.map((region) => link(GUIDES[region].title, `/immigration-lawyers/${region}`, GUIDES[region].description)),
    link("Clients abroad", "/overseas", "how to hire a lawyer in Pakistan from another country"),
    ...OVERSEAS_COUNTRIES.map((c) => link(`From ${c.inText}`, `/overseas/${c.slug}`, "contact steps, call times and power of attorney")),
    "",
    "## For lawyers",
    "",
    link("Register as a lawyer", "/for-lawyers", "how to get a free public listing"),
    link("For immigration lawyers", "/for-lawyers/immigration", "listing and asylum case tools for lawyers in the USA, the UK and Europe"),
    link("Case diary", "/", "what the software does"),
    link("Features", "/features", "every part of the software"),
    ...FEATURES.map((feature) => link(feature.label, featurePath(feature.slug), feature.description)),
    link("Why choose it", COMPARISON_PATH, "price and features next to Odoo, MyCase and NetSuite"),
    link("How to use it", HOW_TO_PATH, "step-by-step guide for lawyers"),
    link("Security", "/security", "how firms are kept apart, who sees what, what AI features send out, and what is not offered yet"),
    link("Urdu guide", `${HOW_TO_PATH}-urdu`, "the same guide in Urdu"),
    link("Urdu website", "/ur", "the same site in Urdu"),
    ...CITY_PAGES.map((page) => link(`Case diary for advocates in ${page.city}`, `/${page.slug}`, page.courts.map((court) => court.name).join("; "))),
    "- Price: free for solo advocates and firms, with no charge per user.",
    "- Accounts: double entry in PKR, profit and loss, balance sheet, separate client money, several offices.",
    "- Payments: clients pay the firm directly by Raast, bank, Easypaisa or JazzCash. The site does not charge cards or take commission.",
    "- Signing: private link with a signature record. Not for powers of attorney, wills, trusts, property sale contracts, cheques or promissory notes.",
    "",
    "## Guides",
    "",
    link("Legal guides", "/guides", "procedures in Pakistan"),
    link("Divorce", "/guides/how-to-file-divorce-pakistan", "talaq and khula steps"),
    link("Bail", "/guides/criminal-bail-application-pakistan", "bail before and after arrest"),
    link("Company registration", "/secp-company-registration-pakistan", "SECP steps and documents"),
    ...articles("courts", "rights"),
    "",
    "## Optional",
    "",
    ...articles("practice"),
    "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
