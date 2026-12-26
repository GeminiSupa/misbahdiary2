import { ArrowRight } from "lucide-react";
import Link from "@/components/i18n/link";
import { PageHero } from "@/components/marketing/blocks";
import { MarketingShell } from "@/components/marketing/shell";
import { JsonLd } from "@/components/seo/json-ld";
import { blogPathIn } from "@/lib/blog-posts";
import { pageMetadata } from "@/lib/i18n/metadata";
import { SITE_NAME, breadcrumbs, getSiteUrl } from "@/lib/seo";
import { useT } from "#i18n";

const title = "Legal Guides for Pakistan: Steps, Papers and Drafts";
const description = "Step-by-step guides to divorce, bail, bounced cheques, succession, property transfer, FIRs, stay orders and company registration in Pakistan.";

export const generateMetadata = pageMetadata({
  title: { absolute: title },
  description,
  alternates: { canonical: "/guides" },
  openGraph: { title, description, url: "/guides", type: "website", images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Lawyer Diary" }] },
});

const GROUPS = [
  {
    title: "Family and inheritance",
    guides: [
      { title: "Divorce: talaq and khula", desc: "Union Council notice, the 90 days, the Family Court, and sample drafts.", href: "/guides/how-to-file-divorce-pakistan" },
      { title: "Succession certificate from NADRA", desc: "Who applies, the papers, the 14-day notice, and when you must go to court.", href: "/blog/succession-certificate-pakistan-nadra" },
    ],
  },
  {
    title: "Police and criminal cases",
    guides: [
      { title: "Bail before and after arrest", desc: "When a court can grant bail, the steps, and a sample application.", href: "/guides/criminal-bail-application-pakistan" },
      { title: "When the police refuse an FIR", desc: "Senior officers, the 1787 helpline, and the Section 22-A petition.", href: "/blog/police-refuse-fir-pakistan-22-a-22-b" },
      { title: "Bounced cheque: Section 489-F", desc: "What the offence needs, and how to get the money back in a civil court.", href: "/blog/cheque-bounce-pakistan-489-f-procedure" },
    ],
  },
  {
    title: "Property and civil cases",
    guides: [
      { title: "Property transfer in Punjab", desc: "Fard, registered deed, mutation, fees and FBR tax rates.", href: "/blog/property-transfer-punjab-registry-mutation-tax" },
      { title: "Stay order", desc: "The three things a court looks for, how long it lasts, and what breaks it.", href: "/blog/stay-order-pakistan-temporary-injunction-procedure" },
      { title: "Legal notice", desc: "When you need one, what to write, and a sample to copy.", href: "/blog/legal-notice-pakistan-format-sample" },
      { title: "Limitation periods", desc: "A table of time limits for appeals and suits.", href: "/blog/limitation-periods-pakistan-appeals-suits-table" },
    ],
  },
  {
    title: "Business",
    guides: [
      { title: "Company registration with SECP", desc: "Name, documents, fees and the online process.", href: "/secp-company-registration-pakistan" },
    ],
  },
  {
    title: "For lawyers",
    guides: [
      { title: "Check the cause list online", desc: "The official page of every High Court and the Punjab district courts.", href: "/blog/check-cause-list-online-pakistan-high-courts" },
      { title: "Become an advocate", desc: "Law-GAT, training, the bar council exam and the papers.", href: "/blog/how-to-become-advocate-pakistan-bar-council-enrolment" },
      { title: "Fee agreement sample", desc: "A short agreement you can copy, with the bar council rules.", href: "/blog/lawyer-fee-agreement-format-pakistan" },
    ],
  },
];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      name: title,
      description,
      url: `${getSiteUrl()}/guides`,
      isPartOf: { "@type": "WebSite", name: SITE_NAME, url: getSiteUrl() },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: GROUPS.flatMap((group) => group.guides).map((guide, index) => ({ "@type": "ListItem", position: index + 1, name: guide.title, url: `${getSiteUrl()}${guide.href}` })),
      },
    },
    breadcrumbs(["Legal guides", "/guides"]),
  ],
};

export default function GuidesPage() {
  const t = useT();
  return (
    <MarketingShell>
      <JsonLd data={structuredData} />
      <main>
        <PageHero title="Legal guides" intro="What to do, which papers to take, and what it costs. Written for Pakistan, with links to the official source.">
          <Link href="/lawyers" className="inline-flex min-h-12 items-center justify-center rounded-lg bg-brand px-6 font-semibold text-brand-navy hover:bg-[#ffa02e]">{t("Find a lawyer")}</Link>
          <Link href="/blog" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-white/40 px-6 font-semibold text-white hover:bg-white/10">{t("All articles")}</Link>
        </PageHero>
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
          {GROUPS.map((group) => (
            <section key={group.title} className="grid gap-x-10 gap-y-2 border-t border-border py-8 first:border-0 first:pt-0 md:grid-cols-[1fr_2.4fr]">
              <h2 className="text-2xl font-bold">{t(group.title)}</h2>
              <ul className="divide-y divide-border">
                {group.guides.map((guide) => (
                  <li key={guide.href}>
                    <Link href={blogPathIn(t.locale, guide.href)} className="group flex items-center justify-between gap-4 py-4">
                      <span>
                        <span className="block text-lg font-bold group-hover:underline">{t(guide.title)}</span>
                        <span className="block text-muted-foreground">{t(guide.desc)}</span>
                      </span>
                      <ArrowRight className="h-5 w-5 shrink-0 text-brand-text transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>
    </MarketingShell>
  );
}
