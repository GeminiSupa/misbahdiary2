import { Check } from "lucide-react";
import Link from "@/components/i18n/link";
import { Crumbs, FaqList, FreeNote, PageHero, RelatedLinks, Section, Steps, heroPrimary, heroSecondary } from "@/components/marketing/blocks";
import { JsonLd } from "@/components/seo/json-ld";
import { CREDENTIALS } from "@/lib/immigration/licences";
import { GUIDES, REGIONS } from "@/lib/immigration/guide";
import { pageMetadata } from "@/lib/i18n/metadata";
import { breadcrumbs, faqPage, getSiteUrl, type Faq } from "@/lib/seo";
import { useT } from "#i18n";

const title = "For Immigration and Asylum Lawyers in the USA, UK and Europe";
const description = "Get a free public listing and run asylum cases in one place: stages, legal deadlines, papers, interpreters, family and reminders on your phone.";

export const generateMetadata = pageMetadata({
  title,
  description,
  alternates: { canonical: "/for-lawyers/immigration" },
  openGraph: { title, description, url: "/for-lawyers/immigration", type: "website", images: ["/og-image.png"] },
});

const TOOLS = [
  ["Stages of each country", "USCIS to the Board of Immigration Appeals, the Home Office to the Upper Tribunal, or registration to appeal in Europe."],
  ["Deadlines counted from one date", "Enter the date of the decision and see the last day, with the rule it comes from. You confirm it before it is saved. Where the law is unclear, the shorter time is used."],
  ["Papers and translations", "Start from the usual list, see what is missing and what still needs a translator. Clients see their part in the portal."],
  ["The person, not just the file", "Nationality, best language, interpreter, special needs, safe ways to contact them, detention, work permit and family."],
  ["Reminders on your phone", "Hearings, interviews and deadlines, two weeks to two hours before, for you and for the client."],
  ["Your time zone and currency", "Court times, invoices and reminders follow the country where you practise."],
] as const;

const faqs: Faq[] = [
  { question: "Is it free?", answer: "Yes. The account and the public listing are both free today, and we take no share of your fees." },
  { question: "How do you check my licence?", answer: "We compare the proof you send with the public register of your bar or regulator. The badge shows the date. If your licence has an end date, we remind you before it and the badge goes when it passes." },
  { question: "Can I join without a badge?", answer: "Yes. We still read the listing before it is public, and it says that we have not checked the licence." },
  { question: "What do clients see?", answer: "Your name, licence type, who licensed you, city, kinds of case, languages, how clients can pay and your phone number. Your licence number and proof of licence are never shown." },
  { question: "Are the counted deadlines legal advice?", answer: "No. They are a suggestion with a link to the rule. You check each date and decide." },
];

export default function ImmigrationForLawyersPage() {
  const t = useT();
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "WebPage", name: title, description, url: `${getSiteUrl()}/for-lawyers/immigration`, inLanguage: "en" },
            breadcrumbs(["For lawyers", "/for-lawyers"], ["Immigration lawyers", "/for-lawyers/immigration"]),
            faqPage(faqs),
          ],
        }}
      />
      <Crumbs trail={[{ label: "For lawyers", href: "/for-lawyers" }, { label: "Immigration lawyers" }]} />
      <main className="pt-5">
        <PageHero title="For immigration and asylum lawyers in the USA, UK and Europe" intro="Let people find you by language, fee and kind of case. Run each case in the same account, with deadlines and reminders." note={<FreeNote />}>
          <Link href="/sign-up" className={heroPrimary}>{t("Create free account")}</Link>
          <Link href="/immigration-lawyers" className={heroSecondary}>{t("See the directory")}</Link>
        </PageHero>
        <div className="mx-auto max-w-5xl space-y-14 px-4 py-10 sm:px-6 sm:py-14">
          <Section title="What you can do">
            <dl className="space-y-4">
              {TOOLS.map(([name, text]) => (
                <div key={name} className="flex gap-3"><Check className="mt-1 h-5 w-5 shrink-0 text-success" aria-hidden /><div><dt className="font-semibold">{t(name)}</dt><dd className="text-muted-foreground">{t(text)}</dd></div></div>
              ))}
            </dl>
          </Section>
          <Section title="Who can join">
            {REGIONS.map((region) => (
              <div key={region}>
                <h3 className="font-semibold">{t(GUIDES[region].name)}</h3>
                <ul className="mt-1 list-disc space-y-1 ps-5 text-muted-foreground">{CREDENTIALS[region].map(({ name }) => <li key={name}>{t(name)}</li>)}</ul>
              </div>
            ))}
            <p className="text-muted-foreground">{t("A listing can only name the work its licence allows. For example, an IAA Level 1 adviser cannot list asylum claims.")}</p>
          </Section>
          <Section title="How to get listed">
            <Steps
              items={[
                { title: "Create your account", text: "Enter your name and email, open the link we send you, and choose a password." },
                { title: "Choose where you practise", text: "The country sets your currency, time zone, stages and deadlines." },
                { title: "Fill in Public Listing", text: "Licence, kinds of case, courts, languages, fees and how you meet clients." },
                { title: "Send proof of your licence", text: "A bar card, practising certificate or accreditation letter. We delete it after checking." },
              ]}
            />
          </Section>
          <Section title="Common questions"><FaqList faqs={faqs} /></Section>
          <Section title="More"><RelatedLinks links={[["/immigration-lawyers", "Find an immigration or asylum lawyer"], ["/security", "Security"], ["/for-lawyers", "For advocates in Pakistan"]]} /></Section>
        </div>
      </main>
    </>
  );
}
