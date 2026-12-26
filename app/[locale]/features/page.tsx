import { ArrowRight, CalendarPlus, FileText, Languages, PenLine, Smartphone, UserSearch } from "lucide-react";
import Link from "@/components/i18n/link";
import { AppScreenshot } from "@/components/landing/app-screenshot";
import { Crumbs, FreeNote, PageHero, heroPrimary, heroSecondary } from "@/components/marketing/blocks";
import { JsonLd } from "@/components/seo/json-ld";
import { HOW_TO_PATH, blogPathIn } from "@/lib/blog-posts";
import { FEATURES, featurePath } from "@/lib/features";
import { pageMetadata } from "@/lib/i18n/metadata";
import { SITE_NAME, breadcrumbs, getSiteUrl } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { useT } from "#i18n";

const title = "Lawyer Diary Features: Free Software for Law Firms";
const description = "Court hearing diary, PKR billing, client portal, AI drafting and firm management for advocates in Pakistan. See what each part does. All of it is free.";

export const generateMetadata = pageMetadata({
  title: { absolute: title },
  description,
  alternates: { canonical: "/features" },
  openGraph: { title, description, url: "/features", type: "website", images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Lawyer Diary" }] },
});

const ALSO = [
  { icon: PenLine, title: "Signed on a phone", text: "Send a fee agreement as a private link and keep a record of who signed and when." },
  { icon: FileText, title: "Case documents", text: "Keep the plaint, orders and evidence with the case, in private storage." },
  { icon: UserSearch, title: "A free public listing", text: "Clients find you by city, court and practice area, and write to you." },
  { icon: Languages, title: "Urdu and English", text: "Change the language with one press. Your clients can too." },
  { icon: Smartphone, title: "Works like an app", text: "Open it in the browser and add it to your home screen. Nothing to install from a store." },
  { icon: CalendarPlus, title: "Dates in your own calendar", text: "Send a hearing to the calendar already on your phone." },
];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      name: title,
      description,
      url: `${getSiteUrl()}/features`,
      isPartOf: { "@type": "WebSite", name: SITE_NAME, url: getSiteUrl() },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: FEATURES.map((feature, index) => ({ "@type": "ListItem", position: index + 1, name: feature.label, url: `${getSiteUrl()}${featurePath(feature.slug)}` })),
      },
    },
    breadcrumbs(["Features", "/features"]),
  ],
};

export default function FeaturesPage() {
  const t = useT();
  return (
    <>
      <JsonLd data={structuredData} />
      <main>
        <PageHero title="Everything a lawyer’s office does, in one diary" intro="Five parts that share the same cases and clients. Use one, or use them all." note={<FreeNote />}>
          <Link href="/sign-up" className={heroPrimary}>{t("Create free account")}</Link>
          <Link href={blogPathIn(t.locale, HOW_TO_PATH)} className={heroSecondary}>{t("How to use it, step by step")}</Link>
        </PageHero>
        <Crumbs trail={[{ label: "Features" }]} />

        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
          {FEATURES.map((feature, index) => (
            <section key={feature.slug} className="rise grid items-center gap-6 border-t border-border py-10 first:border-0 first:pt-0 md:grid-cols-2 md:gap-14">
              <div className={cn(index % 2 && "md:order-2")}>
                <h2 className="text-2xl font-bold sm:text-4xl rtl:text-xl rtl:sm:text-3xl">{t(feature.label)}</h2>
                <p className="mt-3 text-lg text-muted-foreground">{t(feature.intro)}</p>
                <Link href={featurePath(feature.slug)} className="mt-3 inline-flex min-h-11 items-center gap-2 text-lg font-semibold text-brand-text hover:underline">
                  {t("See {0}", [t(feature.label)])} <ArrowRight className="h-5 w-5" aria-hidden />
                </Link>
              </div>
              <div className="mx-auto max-h-80 w-full max-w-[280px] overflow-hidden rounded-xl border border-border sm:max-h-none sm:max-w-none">
                <AppScreenshot name={feature.screen} alt={t(feature.screenAlt)} />
              </div>
            </section>
          ))}
        </div>

        <section className="bg-[#eef2f8]">
          <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
            <h2 className="text-2xl font-bold sm:text-3xl">{t("Also in the diary")}</h2>
            <ul className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {ALSO.map(({ icon: Icon, title: name, text }) => (
                <li key={name}>
                  <Icon className="h-7 w-7 text-brand-text" aria-hidden />
                  <h3 className="mt-2 text-lg font-bold">{t(name)}</h3>
                  <p className="mt-1 text-muted-foreground">{t(text)}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    </>
  );
}
