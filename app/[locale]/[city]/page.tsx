import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/i18n/link";
import "@/components/landing/landing.css";
import { AppScreenshot } from "@/components/landing/app-screenshot";
import { LandingFooter } from "@/components/landing/landing-footer";
import { LandingHeader } from "@/components/landing/landing-header";
import { Crumbs, FaqList, FreeNote, PageHero, RelatedLinks, Section, Steps, heroPrimary, heroSecondary } from "@/components/marketing/blocks";
import { JsonLd } from "@/components/seo/json-ld";
import { CAUSE_LIST_PATH, HOW_TO_PATH, blogPathIn } from "@/lib/blog-posts";
import { CITY_DATA } from "@/lib/city-data";
import { CITY_PAGES, CITY_PAGES_CHECKED_ON, getCityPage } from "@/lib/city-pages";
import { CITY_SLUGS } from "@/lib/constants/city-slugs";
import { localizeMetadata } from "@/lib/i18n/metadata";
import { SITE_NAME, breadcrumbs, faqPage, getSiteUrl, type Faq } from "@/lib/seo";
import { formatDate } from "@/lib/time";
import { getT } from "#i18n";

type Props = { params: Promise<{ city: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => CITY_SLUGS.map((city) => ({ city }));

const titleFor = (city: string) => `Free Case Diary for Advocates in ${city}`;

const FEATURES = [
  { title: "Every date in order", text: "Today’s hearings come first, then the next ones, with the court and your notes." },
  { title: "The whole case on one page", text: "Orders, documents, tasks and fees stay with the case, not in five different places." },
  { title: "Fees in rupees", text: "Send a numbered invoice or a payment link, and see who still owes you." },
  { title: "Urdu and English", text: "Change the language with one button. Each person in your office can use their own." },
];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = getCityPage((await params).city);
  if (!page) return {};
  const title = titleFor(page.city);
  const url = `/${page.slug}`;
  return localizeMetadata({
    title,
    description: page.description,
    alternates: { canonical: url },
    openGraph: { title, description: page.description, url, type: "website", images: ["/og-image.png"] },
  });
}

export default async function CityPage({ params }: Props) {
  const page = getCityPage((await params).city);
  if (!page) notFound();

  const t = await getT();
  const { slug, city } = page;
  const base = getSiteUrl();
  const faqs: Faq[] = [
    ...page.faqs,
    { question: `Is Lawyer Diary free for advocates in ${city}?`, answer: "Yes. It is free today for solo advocates and for firms, with no charge for each user and no card to enter." },
    { question: "Does it read the court’s cause list for me?", answer: "No. Check the official list, then save the date in your diary. The court’s own list is always the one that counts." },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <LandingHeader />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebPage",
              name: titleFor(city),
              description: page.description,
              url: `${base}/${slug}`,
              dateModified: CITY_PAGES_CHECKED_ON,
              inLanguage: "en-PK",
              about: { "@type": "City", name: city, address: { "@type": "PostalAddress", addressCountry: "PK" } },
              mainEntity: {
                "@type": "SoftwareApplication",
                name: SITE_NAME,
                applicationCategory: "BusinessApplication",
                operatingSystem: "Web, Android, iOS",
                url: base,
                offers: { "@type": "Offer", price: "0", priceCurrency: "PKR" },
              },
            },
            breadcrumbs(["For lawyers", "/for-lawyers"], [city, `/${slug}`]),
            faqPage(faqs),
          ],
        }}
      />
      <Crumbs trail={[{ label: "For lawyers", href: "/for-lawyers" }, { label: city }]} />
      <main className="pt-5">
        <PageHero title={t("Free case diary for advocates in {0}", [t(city)])} intro={page.intro} note={<FreeNote />}>
          <Link href="/sign-up" className={heroPrimary}>{t("Create free account")}</Link>
          <Link href={blogPathIn(t.locale, HOW_TO_PATH)} className={heroSecondary}>{t("How to use it, step by step")}</Link>
        </PageHero>

        <div className="mx-auto max-w-5xl space-y-14 px-4 py-12 sm:px-6 sm:py-16">
          <Section title={t("Your courts in {0}", [t(city)])}>
            <dl className="divide-y divide-border border-y border-border">
              {page.courts.map(({ name, text }) => (
                <div key={name} className="grid gap-1 py-5 sm:grid-cols-[1fr_1.6fr] sm:gap-6">
                  <dt className="font-semibold">{t(name)}</dt>
                  <dd className="text-muted-foreground">{t(text)}</dd>
                </div>
              ))}
            </dl>
          </Section>

          <Section title={t("How it helps on a working day")}>
            <p>{t(page.day)}</p>
            <ul className="grid gap-6 pt-2 sm:grid-cols-2">
              {FEATURES.map(({ title, text }) => (
                <li key={title}>
                  <h3 className="font-semibold">{t(title)}</h3>
                  <p className="mt-1 text-muted-foreground">{t(text)}</p>
                </li>
              ))}
            </ul>
            <RelatedLinks
              links={[
                ["/features/court-hearing-diary", "Court hearing diary"],
                ["/features/legal-billing-pkr", "Billing in PKR"],
                ["/features", "See all features"],
              ]}
            />
          </Section>

          <div className="mx-auto max-w-xs overflow-hidden rounded-xl border border-border sm:max-w-none">
            <AppScreenshot name="calendar" alt={t("Lawyer Diary calendar with today’s hearings and the next dates")} />
          </div>

          <Section title={t("Check your dates on the court’s website")}>
            <ul className="space-y-4">
              {page.links.map(({ label, href, text }) => (
                <li key={href}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline">{t(label)}</a>
                  <span className="block text-muted-foreground">{t(text)}</span>
                </li>
              ))}
            </ul>
            <p>
              <Link href={blogPathIn(t.locale, CAUSE_LIST_PATH)} className="font-medium text-primary underline">
                {t("How to check the cause list for every High Court")}
              </Link>
            </p>
            <p className="text-sm text-muted-foreground">{t("Checked {0}. Courts change their websites and benches, so follow the court’s own notice.", [t.date(formatDate(CITY_PAGES_CHECKED_ON))])}</p>
          </Section>

          <Section title={t("Start with one case")}>
            <Steps
              items={[
                { title: "Create your account", text: "Enter your name and email, open the link we send you, and choose a password." },
                { title: "Add one client and one case", text: "Choose the court, or type its name if it is not in the list." },
                { title: "Save the next date", text: "Use it next to your register for a week, then add your other cases when their dates come." },
              ]}
            />
          </Section>

          <Section title={t("Questions advocates ask")}>
            <FaqList faqs={faqs} />
          </Section>

          <div className="rounded-xl bg-brand-soft p-6 sm:p-8">
            <h2 className="text-2xl font-bold">{t("Put your next hearing in it today")}</h2>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              {t.rich("You can also add a <0>free public listing</0>, so clients who search for a lawyer in {1} can call or message you.", [(children) => <Link href="/for-lawyers" className="font-medium text-primary underline">{children}</Link>, t(city)])}
            </p>
            <Link href="/sign-up" className={`${heroPrimary} mt-5`}>{t("Create free account")}</Link>
          </div>

          <nav aria-label={t("Nearby cities")} className="border-t border-border pt-8">
            <h2 className="font-semibold">{t("Nearby cities")}</h2>
            <ul className="mt-2 flex flex-wrap gap-x-5">
              {CITY_PAGES.filter((other) => page.nearby.includes(other.slug)).map((other) => (
                <li key={other.slug}>
                  <Link href={`/${other.slug}`} className="inline-flex min-h-11 items-center text-primary underline">{t(other.city)}</Link>
                </li>
              ))}
            </ul>
            {CITY_DATA[slug] ? (
              <p className="mt-2 text-muted-foreground">
                {t("Do you need a lawyer yourself?")}{" "}
                <Link href={`/lawyers-in-${slug}`} className="inline-flex min-h-11 items-center text-primary underline">{t("Lawyers in {0}", [t(city)])}</Link>
              </p>
            ) : null}
          </nav>
        </div>
      </main>
      <LandingFooter />
    </div>
  );
}
