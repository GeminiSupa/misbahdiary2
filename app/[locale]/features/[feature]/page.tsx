import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/i18n/link";
import { AiDemo } from "@/components/landing/ai-demo";
import { AppScreenshot } from "@/components/landing/app-screenshot";
import { Crumbs, FaqList, FreeNote, PageHero, Section, Steps, heroPrimary, heroSecondary } from "@/components/marketing/blocks";
import { JsonLd } from "@/components/seo/json-ld";
import { blogPathIn } from "@/lib/blog-posts";
import { FEATURES, featurePath, getFeature } from "@/lib/features";
import { localizeMetadata } from "@/lib/i18n/metadata";
import { SITE_NAME, breadcrumbs, faqPage, getSiteUrl } from "@/lib/seo";
import { getT } from "#i18n";

type Props = { params: Promise<{ feature: string }> };

const link = "inline-flex min-h-11 items-center font-semibold text-brand-text underline underline-offset-4";

export const dynamicParams = false;
export const generateStaticParams = () => FEATURES.map(({ slug }) => ({ feature: slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const feature = getFeature((await params).feature);
  if (!feature) return {};
  const { seoTitle: title, description, slug } = feature;
  return localizeMetadata({
    title: { absolute: title },
    description,
    alternates: { canonical: featurePath(slug) },
    openGraph: { title, description, url: featurePath(slug), type: "website", images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Lawyer Diary" }] },
  });
}

export default async function FeaturePage({ params }: Props) {
  const t = await getT();
  const feature = getFeature((await params).feature);
  if (!feature) notFound();
  const path = featurePath(feature.slug);
  const isAi = feature.slug === "ai-legal-assistant";

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "SoftwareApplication",
              name: SITE_NAME,
              applicationCategory: "BusinessApplication",
              operatingSystem: "Web, Android, iOS",
              url: `${getSiteUrl()}${path}`,
              description: feature.description,
              screenshot: `${getSiteUrl()}/screenshots/app/${feature.screen}-desktop.webp`,
              featureList: feature.points.map((point) => point.title),
              offers: { "@type": "Offer", price: "0", priceCurrency: "PKR" },
            },
            faqPage(feature.faqs),
            breadcrumbs(["Features", "/features"], [feature.label, path]),
          ],
        }}
      />
      <main>
        <PageHero title={feature.title} intro={feature.intro} note={<FreeNote />}>
          <Link href="/sign-up" className={heroPrimary}>{t("Create free account")}</Link>
          <Link href="#how" className={heroSecondary}>{t("See how it works")}</Link>
        </PageHero>
        <Crumbs trail={[{ label: "Features", href: "/features" }, { label: feature.label }]} />

        <div className="mx-auto max-w-5xl space-y-14 px-4 py-10 sm:px-6 sm:py-14">
          {isAi ? (
            <AiDemo />
          ) : (
            <div className="mx-auto max-h-[460px] max-w-[300px] overflow-hidden rounded-xl border border-border sm:max-h-none sm:max-w-none">
              <AppScreenshot name={feature.screen} alt={t(feature.screenAlt)} priority />
            </div>
          )}

          <section>
            <h2 className="text-2xl font-bold sm:text-3xl">{t("What you get")}</h2>
            <ul className="mt-6 grid gap-x-12 sm:grid-cols-2">
              {feature.points.map(({ title, text }) => (
                <li key={title} className="rise border-t border-border py-5">
                  <h3 className="text-lg font-bold">{t(title)}</h3>
                  <p className="mt-1 text-muted-foreground">{t(text)}</p>
                </li>
              ))}
            </ul>
          </section>

          <Section id="how" title={feature.stepsTitle}><Steps items={feature.steps} /></Section>

          <Section title={feature.limitsTitle}>
            <ul className="list-disc space-y-2 ps-5 marker:text-brand-text">
              {feature.limits.map((item) => <li key={item}>{t(item)}</li>)}
            </ul>
          </Section>

          <Section title="Common questions"><FaqList faqs={feature.faqs} /></Section>

          <div className="grid gap-10 border-t border-border pt-10 sm:grid-cols-2">
            <nav aria-label={t("More features")}>
              <h2 className="text-xl font-bold">{t("More features")}</h2>
              <ul className="mt-2">
                {FEATURES.filter((other) => other !== feature).map((other) => (
                  <li key={other.slug}><Link href={featurePath(other.slug)} className={link}>{t(other.label)}</Link></li>
                ))}
              </ul>
            </nav>
            <nav aria-label={t("Read next")}>
              <h2 className="text-xl font-bold">{t("Read next")}</h2>
              <ul className="mt-2">
                {feature.reading.map(({ href, label }) => (
                  <li key={href}><Link href={blogPathIn(t.locale, href)} className={link}>{t(label)}</Link></li>
                ))}
              </ul>
            </nav>
          </div>
        </div>

        <section className="bg-brand text-brand-navy">
          <div className="mx-auto flex max-w-5xl flex-col gap-5 px-4 py-12 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <h2 className="text-2xl font-bold sm:text-3xl">{t("Start with your next hearing.")}</h2>
            <Link href="/sign-up" className="press inline-flex min-h-14 shrink-0 items-center justify-center rounded-xl bg-brand-navy px-7 text-lg font-semibold text-white hover:bg-[#1a3157]">{t("Create free account")}</Link>
          </div>
        </section>
      </main>
    </>
  );
}
