import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LawyerResults, LawyerSearchForm, type Search } from "@/components/immigration/lawyer-search";
import { Crumbs, FaqList, PageHero, RelatedLinks, Section, Steps } from "@/components/marketing/blocks";
import { JsonLd } from "@/components/seo/json-ld";
import { EUROPE, US_STATES, countriesIn, type Region } from "@/lib/immigration/countries";
import { FIRST_CALL, GUIDES, IMMIGRATION_CHECKED_ON, REGIONS, SAFETY } from "@/lib/immigration/guide";
import { FEE_OPTIONS, SERVICES, WORLD_LANGUAGES } from "@/lib/immigration/licences";
import { localizeMetadata } from "@/lib/i18n/metadata";
import { breadcrumbs, faqPage, getSiteUrl } from "@/lib/seo";
import { searchAbroad } from "@/lib/server/lawyer-listings";
import { formatDate } from "@/lib/time";
import { getT } from "#i18n";

type Props = { params: Promise<{ region: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

const oneOf = (options: readonly string[], value: unknown) => (typeof value === "string" && options.includes(value) ? value : undefined);
const readRegion = (value: string) => REGIONS.find((region) => region === value);

function readSearch(region: Region, params: Awaited<Props["searchParams"]>): { filters: Search; page: number } {
  const page = Number(params.page);
  return {
    filters: {
      state: region === "us" ? oneOf(US_STATES, params.state) : undefined,
      country: region === "europe" ? oneOf(EUROPE.map((c) => c.code), params.country) : undefined,
      city: region === "uk" && typeof params.city === "string" ? params.city.trim().slice(0, 60) || undefined : undefined,
      service: oneOf(SERVICES, params.service),
      language: oneOf(WORLD_LANGUAGES, params.language),
      fee: oneOf(FEE_OPTIONS, params.fee),
      detained: params.detained === "1" ? "1" : undefined,
      checked: params.checked === "1" ? "1" : undefined,
    },
    page: Number.isInteger(page) && page > 0 && page <= 50 ? page : 1,
  };
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const region = readRegion((await params).region);
  if (!region) return {};
  const { filters, page } = readSearch(region, await searchParams);
  const { title, description } = GUIDES[region];
  const url = `/immigration-lawyers/${region}`;
  return localizeMetadata({
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "website", images: ["/og-image.png"] },
    ...(Object.values(filters).some(Boolean) || page > 1 ? { robots: { index: false, follow: true } } : {}),
  });
}

export default async function RegionPage({ params, searchParams }: Props) {
  const t = await getT();
  const region = readRegion((await params).region);
  if (!region) notFound();
  const guide = GUIDES[region];
  const { filters, page } = readSearch(region, await searchParams);
  const { country, ...rest } = filters;
  const result = await searchAbroad(country ? [country] : countriesIn(region).map((c) => c.code), rest, page);
  const path = `/immigration-lawyers/${region}`;
  const outside = "font-medium text-primary underline";

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "WebPage", name: guide.title, description: guide.description, url: `${getSiteUrl()}${path}`, dateModified: IMMIGRATION_CHECKED_ON, inLanguage: "en" },
            breadcrumbs(["Immigration lawyers", "/immigration-lawyers"], [guide.name, path]),
            faqPage(guide.faqs),
          ],
        }}
      />
      <Crumbs trail={[{ label: "Immigration lawyers", href: "/immigration-lawyers" }, { label: guide.name }]} />
      <main className="pt-5">
        <PageHero title={guide.heading} intro={guide.intro} />
        <div className="mx-auto max-w-5xl space-y-14 px-4 py-10 sm:px-6 sm:py-14">
          <div className="space-y-6">
            <LawyerSearchForm region={region} filters={filters} />
            <LawyerResults region={region} filters={filters} page={page} {...result} />
          </div>

          <Section id="deadlines" title="Deadlines you must not miss">
            <dl className="space-y-5">
              {guide.deadlines.map(({ title, text, source: [label, href] }) => (
                <div key={title}>
                  <dt className="font-semibold">{t(title)}</dt>
                  <dd className="mt-1 text-muted-foreground">{t(text)}{" "}<a href={href} target="_blank" rel="noopener noreferrer" className={outside}>{label}</a></dd>
                </div>
              ))}
            </dl>
            <p>{t("Your own letter always comes first. If it names a shorter time, follow the letter.")}</p>
          </Section>

          <Section id="who" title="Who may help you">
            <p>{t(guide.who.intro)}</p>
            <ul className="list-disc space-y-2 ps-5">{guide.who.items.map((item) => <li key={item}>{t(item)}</li>)}</ul>
            <p className="rounded-xl bg-warning-soft p-4">{t(guide.who.warning)}</p>
          </Section>

          <Section id="first-call" title="Before you call"><Steps items={[...FIRST_CALL]} /></Section>

          <Section id="free" title="Free and official help">
            <p>{t(guide.free.intro)}</p>
            <ul className="space-y-1">{guide.free.links.map(([label, href]) => <li key={href}><a href={href} target="_blank" rel="noopener noreferrer" className={`${outside} inline-flex min-h-11 items-center`}>{t(label)}</a></li>)}</ul>
          </Section>

          <Section id="safety" title="Protect yourself">
            <ul className="list-disc space-y-2 ps-5">{SAFETY.map((item) => <li key={item}>{t(item)}</li>)}</ul>
          </Section>

          <Section id="questions" title="Common questions"><FaqList faqs={guide.faqs} /></Section>

          <Section title="More">
            <RelatedLinks links={[...REGIONS.filter((other) => other !== region).map((other) => [`/immigration-lawyers/${other}`, GUIDES[other].heading] as [string, string]), ["/for-lawyers/immigration", "Are you an immigration lawyer? Get listed"]]} />
            <p className="text-sm text-muted-foreground">
              {t("Sources")}: {guide.sources.map(([label, href], index) => <span key={href}>{index ? t("; ") : null}<a href={href} target="_blank" rel="noopener noreferrer" className={outside}>{label}</a></span>)}.{" "}
              {t("Checked {0}. This is general information, not legal advice. Rules change, so confirm them before you act.", [t.date(formatDate(IMMIGRATION_CHECKED_ON))])}
            </p>
          </Section>
        </div>
      </main>
    </>
  );
}
