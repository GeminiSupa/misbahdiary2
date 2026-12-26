import type { ReactNode } from "react";
import Link from "@/components/i18n/link";
import { Crumbs, FaqList, PageHero, Section } from "@/components/marketing/blocks";
import { MarketingShell } from "@/components/marketing/shell";
import { JsonLd } from "@/components/seo/json-ld";
import { blogPathIn } from "@/lib/blog-posts";
import { SITE_NAME, SITE_PUBLISHER, breadcrumbs, faqPage, getSiteUrl, type Faq } from "@/lib/seo";
import { useT } from "#i18n";

export type GuideLink = { href: string; label: string };

type Props = {
  title: string;
  description: string;
  intro: string;
  path: string;
  crumb: string;
  updated: string;
  faqs: Faq[];
  /** Parts of the page, for the links at the top. */
  parts: { id: string; label: string }[];
  related: GuideLink[];
  children: ReactNode;
};

export const guideLink = "font-semibold text-brand-text underline underline-offset-4";

/** Sample document a reader can copy. Courts work in English, so it is never translated. */
export function SampleDraft({ children }: { children: string }) {
  return (
    <pre lang="en" dir="ltr" className="whitespace-pre-wrap rounded-xl border border-border bg-[#f5f7fa] p-5 text-start font-sans text-base leading-relaxed">{children}</pre>
  );
}

export function GuideList({ items }: { items: string[] }) {
  const t = useT();
  return <ul className="list-disc space-y-2 ps-5 marker:text-brand-text">{items.map((item) => <li key={item}>{t(item)}</li>)}</ul>;
}

/** A step-by-step legal guide: answer first, then the steps, sample papers, questions and what to read next. */
export function GuidePage({ title, description, intro, path, crumb, updated, faqs, parts, related, children }: Props) {
  const t = useT();
  const url = `${getSiteUrl()}${path}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: title,
        description,
        image: `${getSiteUrl()}/og-image.png`,
        url,
        mainEntityOfPage: url,
        inLanguage: "en-PK",
        dateModified: updated,
        author: { "@type": "Organization", name: SITE_NAME, url: getSiteUrl() },
        publisher: { "@type": "Organization", name: SITE_PUBLISHER, logo: { "@type": "ImageObject", url: `${getSiteUrl()}/ux4u-logo.png` } },
      },
      faqPage(faqs),
      breadcrumbs(["Legal guides", "/guides"], [crumb, path]),
    ],
  };
  return (
    <MarketingShell>
      <JsonLd data={structuredData} />
      <main>
        <PageHero
          title={title}
          intro={intro}
          note={<p className="mt-5 text-[15px] text-white/75">{t("Updated")}{" "}<time dateTime={updated}>{t.date(new Date(updated).toLocaleDateString("en-PK", { year: "numeric", month: "long", day: "numeric" }))}</time></p>}
        />
        <Crumbs trail={[{ label: "Legal guides", href: "/guides" }, { label: crumb }]} />
        <nav aria-label={t("On this page")} className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">
          <ul className="flex flex-wrap gap-2">
            {parts.map(({ id, label }) => (
              <li key={id}><a href={`#${id}`} className="inline-flex min-h-11 items-center rounded-full border border-border px-4 font-medium hover:border-brand hover:text-brand-text">{t(label)}</a></li>
            ))}
          </ul>
        </nav>
        <article className="mx-auto max-w-5xl space-y-14 px-4 py-10 sm:px-6 sm:py-14">
          {children}
          <Section id="questions" title="Common questions"><FaqList faqs={faqs} /></Section>
          <p className="max-w-3xl border-t border-border pt-5 text-muted-foreground">
            {t("This is general information, not legal advice. Laws and fees change, so check the current rule or ask an advocate before you act.")}
          </p>
        </article>

        <section className="bg-[#eef2f8]">
          <div className="mx-auto grid max-w-5xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2">
            <div>
              <h2 className="text-2xl font-bold">{t("Need a lawyer for this?")}</h2>
              <p className="mt-2 text-muted-foreground">{t("Search by city and practice area, then call or message the lawyer yourself. Searching and messaging are free, and you do not need an account.")}</p>
              <Link href="/lawyers" className="press mt-5 inline-flex min-h-12 items-center justify-center rounded-lg bg-brand px-6 font-semibold text-brand-navy hover:bg-[#ffa02e]">{t("Find a lawyer")}</Link>
            </div>
            <div>
              <h2 className="text-2xl font-bold">{t("Read next")}</h2>
              <ul className="mt-2">
                {related.map(({ href, label }) => <li key={href}><Link href={blogPathIn(t.locale, href)} className={`${guideLink} inline-flex min-h-11 items-center`}>{t(label)}</Link></li>)}
              </ul>
            </div>
          </div>
        </section>
      </main>
    </MarketingShell>
  );
}
