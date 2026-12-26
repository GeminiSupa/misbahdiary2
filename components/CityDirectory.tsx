import { ExternalLink, Phone } from "lucide-react";
import Link from "@/components/i18n/link";
import { Crumbs, FaqList, PageHero, Section, heroPrimary, heroSecondary } from "@/components/marketing/blocks";
import { MarketingShell } from "@/components/marketing/shell";
import { JsonLd } from "@/components/seo/json-ld";
import { CITY_DATA, COMMON_FAQS } from "@/lib/city-data";
import { breadcrumbs, faqPage, getSiteUrl } from "@/lib/seo";
import { useT } from "#i18n";

const link = "font-semibold text-brand-text underline underline-offset-4";

/** Law firms in one city. Our own WhatsApp button stays off, so it is not mistaken for a firm's. */
export function CityDirectory({ cityKey }: { cityKey: keyof typeof CITY_DATA }) {
  const t = useT();
  const data = CITY_DATA[cityKey];
  const faqs = [...data.faqs, ...COMMON_FAQS];
  const path = `/lawyers-in-${cityKey}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: `Law firms in ${data.city}`,
        description: data.intro,
        url: `${getSiteUrl()}${path}`,
        mainEntity: {
          "@type": "ItemList",
          itemListElement: data.lawyers.map((firm, index) => ({
            "@type": "ListItem",
            position: index + 1,
            item: {
              "@type": "LegalService",
              name: firm.name,
              url: firm.website,
              telephone: firm.contact,
              address: { "@type": "PostalAddress", addressLocality: data.city, addressCountry: "PK" },
            },
          })),
        },
      },
      faqPage(faqs),
      breadcrumbs(["Find a lawyer", "/lawyers"], [`Lawyers in ${data.city}`, path]),
    ],
  };

  return (
    <MarketingShell whatsapp={false}>
      <JsonLd data={structuredData} />
      <main>
        <PageHero title={t("Lawyers in {0}", [t(data.city)])} intro={data.intro}>
          <Link href={`/lawyers?city=${data.city}`} className={heroPrimary}>{t("Search the lawyer directory")}</Link>
          <Link href="#listings" className={heroSecondary}>{t("See law firms")}</Link>
        </PageHero>
        <Crumbs trail={[{ label: "Find a lawyer", href: "/lawyers" }, { label: data.city }]} />
        <div className="mx-auto max-w-5xl space-y-14 px-4 py-10 sm:px-6 sm:py-14">
          <section id="listings" className="scroll-mt-24">
            <h2 className="text-2xl font-bold sm:text-3xl">{t("Law firms")}</h2>
            <p className="mt-2 max-w-3xl text-muted-foreground">
              {t.rich("We have not checked, ranked or recommended these firms. If this is your firm, <0>ask us to correct or remove it</0>.", [(children) => <Link href="/contact" className={link}>{children}</Link>])}
            </p>
            <ul className="mt-5 grid gap-x-10 md:grid-cols-2">
              {data.lawyers.map((firm) => (
                <li key={firm.name} className="border-t border-border py-5">
                  <h3 className="text-lg font-bold">{firm.name}</h3>
                  <p className="text-muted-foreground">{t(firm.specialization)}</p>
                  {firm.website ? (
                    <a href={firm.website} target="_blank" rel="noopener noreferrer" className={`${link} inline-flex min-h-11 items-center gap-2`}>
                      {t("Visit Website")}<ExternalLink className="h-4 w-4" aria-hidden />
                    </a>
                  ) : null}
                  {firm.contact ? (
                    <a href={`tel:${firm.contact.replace(/\s/g, "")}`} dir="ltr" className={`${link} inline-flex min-h-11 items-center gap-2`}>
                      <Phone className="h-4 w-4" aria-hidden />{firm.contact}
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>

          <Section title="Practice Areas">
            <ul className="flex flex-wrap gap-2 text-base">
              {data.practiceAreas.map((area) => <li key={area} className="rounded-full border border-border px-4 py-2">{t(area)}</li>)}
            </ul>
          </Section>

          <Section title="Common questions"><FaqList faqs={faqs} /></Section>

          <Section title="Before you hire">
            <ul className="space-y-1">
              <li><Link href="/guides" className={`${link} inline-flex min-h-11 items-center`}>{t("Step-by-step legal guides")}</Link></li>
              <li><Link href="/blog/legal-notice-pakistan-format-sample" className={`${link} inline-flex min-h-11 items-center`}>{t("Legal notice: format and sample")}</Link></li>
              <li><Link href="/overseas" className={`${link} inline-flex min-h-11 items-center`}>{t("Hire a lawyer in Pakistan from abroad")}</Link></li>
            </ul>
          </Section>
        </div>

        <section className="bg-brand-navy text-white">
          <div className="mx-auto flex max-w-5xl flex-col gap-5 px-4 py-12 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <h2 className="text-2xl font-bold">{t("Are you a lawyer?")}</h2>
              <p className="mt-1 max-w-xl text-white/80">{t("Create a free account, then open Public Listing to be found by city, court and practice area.")}</p>
            </div>
            <Link href="/for-lawyers" className={`${heroPrimary} shrink-0`}>{t("Add your listing")}</Link>
          </div>
        </section>
      </main>
    </MarketingShell>
  );
}
