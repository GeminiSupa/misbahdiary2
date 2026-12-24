import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { notFound } from "next/navigation";
import { Crumbs, FaqList, PageHero, Section, heroPrimary, heroSecondary } from "@/components/marketing/blocks";
import { ContactSteps, PropertyCourt, SafetyList } from "@/components/marketing/overseas";
import { JsonLd } from "@/components/seo/json-ld";
import { OVERSEAS_CHECKED_ON, OVERSEAS_COUNTRIES, getOverseasCountry, timeInCity } from "@/lib/overseas-countries";
import { breadcrumbs, faqPage, getSiteUrl, type Faq } from "@/lib/seo";
import { formatDate } from "@/lib/time";
import { getT } from "#i18n";
import { localizeMetadata } from "@/lib/i18n/metadata";

type Props = { params: Promise<{ country: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => OVERSEAS_COUNTRIES.map(({ slug }) => ({ country: slug }));

const titleFor = (inText: string) => `Hire a Lawyer in Pakistan from ${inText}`;
const descriptionFor = (inText: string) =>
  `Living in ${inText}? How to contact a lawyer in Pakistan, sign a power of attorney at the Pakistani mission, and when to call.`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const country = getOverseasCountry((await params).country);
  if (!country) return {};
  const title = titleFor(country.inText);
  const description = descriptionFor(country.inText);
  const url = `/overseas/${country.slug}`;
  return localizeMetadata({ title, description, alternates: { canonical: url }, openGraph: { title, description, url, type: "website", images: ["/og-image.png"] } });
}

export default async function OverseasCountryPage({ params }: Props) {
  const t = await getT();
  const country = getOverseasCountry((await params).country);
  if (!country) notFound();

  const path = `/overseas/${country.slug}`;
  const times = country.cities.map((city) => ({ name: city.name, ...timeInCity(city.timeZone) }));
  const faqs: Faq[] = [
    {
      question: `How do I contact a lawyer in Pakistan from ${country.inText}?`,
      answer: `Open a lawyer's page in the Lawyer Diary directory and use Call, WhatsApp or Send a message. In ${times[0].name}, 5 pm in Pakistan is ${times[0].fivePm}.`,
    },
    { question: `I live in ${country.inText} and have no Pakistani ID. Can I still give a power of attorney?`, answer: country.foreignNationals },
    { question: `Will Pakistan accept a public document issued in ${country.inText}?`, answer: country.localDocuments },
  ];

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebPage",
              name: titleFor(country.inText),
              description: descriptionFor(country.inText),
              url: `${getSiteUrl()}${path}`,
              dateModified: OVERSEAS_CHECKED_ON,
              inLanguage: "en",
            },
            breadcrumbs(["Clients abroad", "/overseas"], [country.name, path]),
            faqPage(faqs),
          ],
        }}
      />
      <Crumbs trail={[{ label: "Clients abroad", href: "/overseas" }, { label: country.name }]} />
      <main className="pt-5">
        <PageHero
          title={t("Hire a lawyer in Pakistan from {0}", [t(country.inText)])}
          intro={t("What to do when you live in {0} and your property, family or court matter is in Pakistan.", [t(country.inText)])}
        >
          <Link href="/lawyers?whatsapp=1" className={heroPrimary}>{t("Find a lawyer on WhatsApp")}</Link>
          <a href="#power-of-attorney" className={heroSecondary}>{t("Power of attorney steps")}</a>
        </PageHero>

        <div className="mx-auto max-w-5xl space-y-14 px-4 py-12 sm:px-6 sm:py-16">
          <Section title={t("How to contact a lawyer")}>
            <ContactSteps />
          </Section>

          <Section title={t("When to call")}>
            <p>
              {t("Lawyers are often in court in the morning. {0}", [times[0].hoursAhead >= 9 ? t("Their late afternoon is very early for you, so ask for an evening call, Pakistan time.") : t("Late afternoon in Pakistan is usually a better time to ask for a call.")])}
            </p>
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-start text-base">
                <thead className="bg-muted/50">
                  <tr>
                    <th scope="col" className="p-3 font-semibold">{t("City")}</th>
                    <th scope="col" className="p-3 font-semibold">{t("Pakistan is ahead by")}</th>
                    <th scope="col" className="p-3 font-semibold">{t("5 pm in Pakistan is")}</th>
                  </tr>
                </thead>
                <tbody>
                  {times.map((time) => (
                    <tr key={time.name} className="border-t border-border">
                      <th scope="row" className="p-3 font-medium">{t(time.name)}</th>
                      <td className="p-3">{t.date(t.msg(time.ahead))}</td>
                      <td className="p-3">{t.date(t.msg(time.fivePm))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          <Section id="power-of-attorney" title={t("Sign a power of attorney in {0}", [t(country.inText)])}>
            <p>
              {t("It lets a person you trust act for you in Pakistan. That person is called your attorney. Ask your lawyer to draft it for one matter only.")}
            </p>
            <h3 className="font-semibold">{t("At the {0}", [t(country.missionName)])}</h3>
            <ul className="list-disc space-y-2 ps-5">
              {country.missionSteps.map((step) => <li key={step}>{t(step)}</li>)}
            </ul>
            <h3 className="font-semibold">{t("Online")}</h3>
            <p>
              {t.rich("If you have a Pakistani identity card, you can apply on <0>NADRA's portal</0>. You upload the documents and biometrics, pay online and join a video interview.", [(children) => <a href="https://poa.nadra.gov.pk/" target="_blank" rel="noopener noreferrer" className="text-primary underline">{children}</a>])}
            </p>
            <h3 className="font-semibold">{t("After it is attested")}</h3>
            <p>
              {t("Send it to Pakistan soon. Section 18 of the Stamp Act 1899 allows stamping within three months after the document first arrives in Pakistan. Ask your lawyer whether it must also be registered.")}
            </p>
          </Section>

          <PropertyCourt />
          <SafetyList />

          <Section title={t("Common questions")}>
            <FaqList faqs={faqs} />
          </Section>

          <Section title={t("Sources")}>
            <ul className="space-y-2 text-base">
              {country.sources.map(({ label, href }) => (
                <li key={href}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary underline">{t(label)}</a>
                </li>
              ))}
              <li>
                <Link href="/overseas" className="text-primary underline">{t("The laws and online portal are linked on our main page for clients abroad")}</Link>
              </li>
            </ul>
            <p className="text-sm text-muted-foreground">
              {t("Checked {0}. This is general information, not legal advice. Missions change their requirements, so read the official page before you travel.", [t.date(formatDate(OVERSEAS_CHECKED_ON))])}
            </p>
          </Section>

          <nav aria-label={t("Other countries")} className="border-t border-border pt-8">
            <h2 className="font-semibold">{t("Other countries")}</h2>
            <ul className="mt-2 flex flex-wrap gap-x-5">
              {OVERSEAS_COUNTRIES.filter(({ slug }) => slug !== country.slug).map(({ slug, name }) => (
                <li key={slug}>
                  <Link href={`/overseas/${slug}`} className="inline-flex min-h-11 items-center text-primary underline">{t(name)}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </main>
    </>
  );
}
