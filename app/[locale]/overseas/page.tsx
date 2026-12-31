import Link from "@/components/i18n/link";
import { ChevronRight } from "lucide-react";
import { Crumbs, FaqList, PageHero, RelatedLinks, Section, Steps, heroPrimary } from "@/components/marketing/blocks";
import { ContactSteps, PropertyCourt, SafetyList } from "@/components/marketing/overseas";
import { JsonLd } from "@/components/seo/json-ld";
import { OVERSEAS_CHECKED_ON, OVERSEAS_COUNTRIES } from "@/lib/overseas-countries";
import { breadcrumbs, faqPage, getSiteUrl, type Faq } from "@/lib/seo";
import { formatDate } from "@/lib/time";
import { useT } from "#i18n";
import { pageMetadata } from "@/lib/i18n/metadata";

const title = "Hire a Lawyer in Pakistan from Abroad";
const description =
  "How overseas Pakistanis and foreign clients can find and contact a lawyer in Pakistan, sign a power of attorney abroad and pay safely.";

export const generateMetadata = pageMetadata({
  title,
  description,
  alternates: { canonical: "/overseas" },
  openGraph: { title, description, url: "/overseas", type: "website", images: ["/og-image.png"] },
});

const faqs: Faq[] = [
  {
    question: "Can I hire a lawyer in Pakistan without travelling there?",
    answer:
      "Often, yes. You can talk by phone or WhatsApp and give someone in Pakistan a power of attorney to sign and appear for you. Some steps may still need you, so ask the lawyer which ones before you agree a fee.",
  },
  {
    question: "How do I contact a lawyer from another country?",
    answer:
      "Open the lawyer's page in our directory and use Call, WhatsApp or Send a message. To send a message you give your name and an email address or phone number from any country. The conversation is between you and the lawyer.",
  },
  {
    question: "Can I make a power of attorney online?",
    answer:
      "Holders of a Pakistani identity card can apply on NADRA's portal, poa.nadra.gov.pk. You upload the documents and biometrics, pay online and join a video interview with the Pakistani mission. Your witnesses are also verified.",
  },
  {
    question: "Does Lawyer Diary charge clients or take a commission?",
    answer: "No. Searching is free, and we take no part of what you pay the lawyer.",
  },
  {
    question: "Does Lawyer Diary list lawyers in other countries?",
    answer: "Only for immigration and asylum cases in the USA, the UK and Europe, on a separate page. For any other case in a court abroad, you need a lawyer licensed there.",
  },
];

export default function OverseasPage() {
  const t = useT();
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "WebPage", name: title, description, url: `${getSiteUrl()}/overseas`, dateModified: OVERSEAS_CHECKED_ON, inLanguage: "en" },
            breadcrumbs(["Clients abroad", "/overseas"]),
            faqPage(faqs),
          ],
        }}
      />
      <Crumbs trail={[{ label: "Clients abroad" }]} />
      <main className="pt-5">
        <PageHero
          title={t("Hire a lawyer in Pakistan from abroad")}
          intro={t("For property, family, inheritance and business matters in Pakistan while you live in another country. Find an advocate, talk on WhatsApp, and act through a power of attorney.")}
        >
          <Link href="/lawyers?whatsapp=1" className={heroPrimary}>{t("Find a lawyer on WhatsApp")}</Link>
        </PageHero>

        <div className="mx-auto max-w-5xl space-y-14 px-4 py-12 sm:px-6 sm:py-16">
          <section aria-labelledby="countries">
            <h2 id="countries" className="text-2xl font-bold tracking-tight sm:text-3xl">{t("Where do you live?")}</h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {OVERSEAS_COUNTRIES.map((country) => (
                <li key={country.slug}>
                  <Link
                    href={`/overseas/${country.slug}`}
                    className="group flex min-h-16 items-center justify-between gap-2 rounded-xl border border-border bg-card p-4 font-semibold hover:border-primary/40"
                  >
                    {t(country.name)}
                    <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-muted-foreground">
              {t("In another country? The steps below still apply. Ask your nearest Pakistani mission what it needs for a power of attorney.")}
            </p>
          </section>

          <Section title={t("How to contact a lawyer")}>
            <ContactSteps />
          </Section>

          <Section title={t("Giving someone a power of attorney")}>
            <p>
              {t("A power of attorney lets a person you trust sign papers or appear for you in Pakistan. That person is called your attorney. It can be your lawyer or a relative.")}
            </p>
            <Steps
              items={[
                { title: "Have it drafted", text: "Ask your lawyer to write it for one matter only, with the property or case named. A general power gives away much more control." },
                { title: "Have it attested", text: "Sign it at the Pakistani embassy or consulate, or apply on NADRA's online portal if you have a Pakistani identity card." },
                {
                  title: "Send it to Pakistan and have it stamped in time",
                  text: "Under section 18 of the Stamp Act 1899, a document signed abroad may be stamped within three months after it first arrives in Pakistan. Ask your lawyer whether it must also be registered.",
                },
              ]}
            />
          </Section>

          <PropertyCourt />
          <SafetyList />

          <Section title={t("Common questions")}>
            <FaqList faqs={faqs} />
            <RelatedLinks links={[["/immigration-lawyers", "Find an immigration or asylum lawyer"]]} />
          </Section>

          <Section title={t("Legal guides")}>
            <RelatedLinks
              links={[
                ["/blog/succession-certificate-pakistan-nadra", "Succession certificate from NADRA"],
                ["/blog/property-transfer-punjab-registry-mutation-tax", "Property transfer in Punjab"],
                ["/guides/how-to-file-divorce-pakistan", "Divorce: talaq and khula"],
                ["/guides", "All legal guides"],
              ]}
            />
          </Section>

          <Section title={t("Sources")}>
            <ul className="space-y-2 text-base">
              {[
                ["NADRA online power of attorney", "https://poa.nadra.gov.pk/"],
                ["Embassy of Pakistan, Washington: the online steps", "https://mofa.gov.pk/washington-power-of-attorney"],
                ["Stamp Act 1899 (Sindh Judicial Academy)", "https://sja.gos.pk/assets/Updated_Laws/Stamp%20Act%2C%201899.pdf"],
                ["Special Court (Overseas Pakistanis Property) Act 2024", "https://na.gov.pk/uploads/documents/6729d08c8005a_844.pdf"],
              ].map(([label, href]) => (
                <li key={href}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary underline">{t(label)}</a>
                </li>
              ))}
            </ul>
            <p className="text-sm text-muted-foreground">
              {t("Checked {0}. This is general information, not legal advice. Rules change, so confirm them before you act.", [t.date(formatDate(OVERSEAS_CHECKED_ON))])}
            </p>
          </Section>
        </div>
      </main>
    </>
  );
}
