import { ChevronRight } from "lucide-react";
import Link from "@/components/i18n/link";
import { Crumbs, FaqList, PageHero, RelatedLinks, Section, Steps } from "@/components/marketing/blocks";
import { JsonLd } from "@/components/seo/json-ld";
import { FIRST_CALL, GUIDES, IMMIGRATION_CHECKED_ON, REGIONS, SAFETY } from "@/lib/immigration/guide";
import { pageMetadata } from "@/lib/i18n/metadata";
import { breadcrumbs, faqPage, getSiteUrl, type Faq } from "@/lib/seo";
import { useT } from "#i18n";

const title = "Find an Immigration or Asylum Lawyer";
const description = "Search immigration and asylum lawyers in the USA, the UK and Europe by language, fee and kind of case. Free to use, with official registers and deadlines.";

export const generateMetadata = pageMetadata({
  title,
  description,
  alternates: { canonical: "/immigration-lawyers" },
  openGraph: { title, description, url: "/immigration-lawyers", type: "website", images: ["/og-image.png"] },
});

const TEXT = {
  us: "Attorneys and accredited representatives, by state. One-year asylum limit, court appeals, detention.",
  uk: "Solicitors, barristers and registered advisers, by city. Legal aid, Home Office claims, tribunal appeals.",
  europe: "Lawyers in 30 countries. The EU rules of June 2026, short appeal times and free counselling.",
} as const;

const faqs: Faq[] = [
  { question: "In which country should I look for a lawyer?", answer: "In the country where your case is, or where you have applied. A lawyer in your home country can help with documents there, but not with a claim abroad." },
  { question: "Does it cost anything to search or to send a message?", answer: "No. Searching and messaging are free, you need no account, and we take no part of what you pay the lawyer." },
  { question: "Who can read what I write to a lawyer here?", answer: "The lawyer you wrote to, and anyone who has the private link to the conversation. Do not forward the link. You can delete the conversation at any time." },
  { question: "Does Lawyer Diary recommend these lawyers?", answer: "No. A badge means we compared the licence with the official register on the date shown. It says nothing about how good the lawyer is, and nobody can pay for a higher place." },
];

export default function ImmigrationLawyersPage() {
  const t = useT();
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "WebPage", name: title, description, url: `${getSiteUrl()}/immigration-lawyers`, dateModified: IMMIGRATION_CHECKED_ON, inLanguage: "en" },
            breadcrumbs(["Immigration lawyers", "/immigration-lawyers"]),
            faqPage(faqs),
          ],
        }}
      />
      <Crumbs trail={[{ label: "Immigration lawyers" }]} />
      <main className="pt-5">
        <PageHero title="Find an immigration or asylum lawyer" intro="For asylum seekers, families, workers and students. Choose the country where your case is, then search by language, fee and kind of case." />
        <div className="mx-auto max-w-5xl space-y-14 px-4 py-10 sm:px-6 sm:py-14">
          <section aria-labelledby="where">
            <h2 id="where" className="text-2xl font-bold tracking-tight sm:text-3xl">{t("Where is your case?")}</h2>
            <ul className="mt-5 grid gap-3 lg:grid-cols-3">
              {REGIONS.map((region) => (
                <li key={region}>
                  <Link href={`/immigration-lawyers/${region}`} className="group flex h-full items-center justify-between gap-3 rounded-xl border border-border bg-card p-5 hover:border-primary/40">
                    <span><span className="block text-lg font-semibold group-hover:underline">{t(GUIDES[region].name)}</span><span className="mt-1 block text-muted-foreground">{t(TEXT[region])}</span></span>
                    <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <Section title="Before you call"><Steps items={[...FIRST_CALL]} /></Section>
          <Section title="Protect yourself"><ul className="list-disc space-y-2 ps-5">{SAFETY.map((item) => <li key={item}>{t(item)}</li>)}</ul></Section>
          <Section title="Common questions"><FaqList faqs={faqs} /></Section>
          <Section title="More">
            <RelatedLinks links={[["/for-lawyers/immigration", "Are you an immigration lawyer? Get listed"], ["/lawyers", "Find a lawyer in Pakistan"], ["/conversation", "Find your conversations"]]} />
          </Section>
        </div>
      </main>
    </>
  );
}
