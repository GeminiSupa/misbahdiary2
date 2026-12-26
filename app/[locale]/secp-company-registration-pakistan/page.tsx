import { breadcrumbs, faqPage, getSiteUrl } from "@/lib/seo";
import Link from "@/components/i18n/link";
import { JsonLd } from "@/components/seo/json-ld";
import { FaqList } from "@/components/marketing/blocks";
import { MarketingShell } from "@/components/marketing/shell";
import { useT } from "#i18n";
import { pageMetadata } from "@/lib/i18n/metadata";

const baseUrl = getSiteUrl();
const pagePath = "/secp-company-registration-pakistan";
const pageUrl = `${baseUrl}${pagePath}`;

export const generateMetadata = pageMetadata({
  metadataBase: new URL(baseUrl),
  title: {
    absolute: "SECP Company Registration Pakistan 2026 | Complete Guide",
  },
  description:
    "Complete guide for SECP company registration Pakistan. Learn process, fees, documents, and step-by-step registration.",
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  alternates: {
    canonical: pageUrl,
  },
  openGraph: {
    title: "SECP Company Registration Pakistan 2026",
    description: "Step-by-step guide to SECP company registration in Pakistan.",
    type: "article",
    url: pageUrl,
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Lawyer Diary" }],
  },
});

const articleLd = {
  "@type": "Article",
  headline: "SECP Company Registration Pakistan",
  description: "Step-by-step SECP company registration guide in Pakistan.",
  author: {
    "@type": "Organization",
    name: "Vakeel Diary",
  },
  publisher: {
    "@type": "Organization",
    name: "Vakeel Diary",
  },
  mainEntityOfPage: pageUrl,
};

const faqs = [
  {
    question: "How long does SECP registration take?",
    answer: "Often about two to five working days for straightforward files, longer if SECP raises queries or your name is contested.",
  },
  {
    question: "What is SECP registration fee in Pakistan?",
    answer: "Fees depend on capital, company type, and current schedules—verify the live table on the official website before you pay.",
  },
  {
    question: "Can I register a company online in Pakistan?",
    answer: "Yes. The eServices portal is designed for digital incorporation, including payments and document uploads where applicable.",
  },
  {
    question: "What documents are required?",
    answer: "You will generally need identity documents for subscribers and directors, registered office details, M&A, and director consents—confirm the exact bundle for your entity type on SECP forms.",
  },
];

export default function SecpCompanyRegistrationPakistanPage() {
  const t = useT();
  return (
    <MarketingShell>
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [articleLd, faqPage(faqs), breadcrumbs(["Legal guides", "/guides"], ["SECP registration", pagePath])] }} />

      <main className="mx-auto max-w-3xl px-4 pb-16 pt-6 text-base text-foreground sm:px-6 sm:pt-8 lg:px-8">
        <Link
          href="/guides"
          className="mb-6 inline-flex min-h-[44px] items-center gap-1 font-medium text-muted-foreground transition hover:text-foreground"
        >
          {t("← Legal guides")}
        </Link>

        <article className="space-y-6">
          <h1 className="text-2xl font-bold leading-tight text-foreground sm:text-3xl md:text-4xl">
            {t("SECP company registration Pakistan: 2026 practical guide")}
          </h1>

          <p className="text-base leading-relaxed text-foreground">
            {t.rich("<0>SECP company registration Pakistan</0> is the standard route to incorporate a company under the Companies Act 2017. Whether you are launching a startup or formalizing an existing business, understanding the <1>SECP registration process Pakistan</1> helps you avoid common filing errors.", [(children) => <strong>{children}</strong>, (children) => <strong>{children}</strong>])}
          </p>
          <p className="text-base leading-relaxed text-foreground">
            {t.rich("This guide summarizes how <0>company registration Pakistan SECP</0> works online, which documents to keep ready, and where <1>SECP fees Pakistan</1> fit into your plan—always pair this overview with the official portal for current amounts.", [(children) => <strong>{children}</strong>, (children) => <strong>{children}</strong>])}
          </p>
          <p className="text-base leading-relaxed text-foreground">
            {t.rich("If you want a broader comparison of structures before you incorporate, read our <0>business registration Pakistan overview</0>. For hands-on help, <1>contact us</1>.", [(children) => <Link
              href="/blog/business-registration-pakistan"
              className="font-medium text-brand-text underline-offset-2 hover:underline"
            >{children}</Link>, (children) => <Link href="/contact" className="font-medium text-brand-text underline-offset-2 hover:underline">{children}</Link>])}
          </p>

          <h2 className="text-xl font-semibold leading-snug text-foreground sm:text-2xl">
            {t("SECP registration process Pakistan: what to expect")}
          </h2>
          <p className="text-base leading-relaxed text-foreground">
            {t("Most teams move through a predictable sequence: account on eServices, name availability, form submission, and fee payment. Expect a few revision cycles if your name or attachments need correction.")}
          </p>
          <h3 className="text-lg font-semibold text-foreground sm:text-xl">{t("Core checkpoints")}</h3>
          <ul className="list-disc space-y-2 ps-5 text-base leading-relaxed text-foreground sm:ps-6">
            <li>{t("Secure a unique name that follows SECP naming rules.")}</li>
            <li>{t("Align shareholding, directors, and registered office details across all forms.")}</li>
            <li>{t("Upload clear scans—blurred CNIC copies are a frequent delay.")}</li>
          </ul>

          <h2 className="text-xl font-semibold leading-snug text-foreground sm:text-2xl">
            {t("Company registration Pakistan SECP: documents that matter")}
          </h2>
          <p className="text-base leading-relaxed text-foreground">
            {t("Exact annexures change with company type, but directors and subscribers should keep identity and address proofs ready before you start the session.")}
          </p>
          <h3 className="text-lg font-semibold text-foreground sm:text-xl">{t("Typical building blocks")}</h3>
          <ul className="list-disc space-y-2 ps-5 text-base leading-relaxed text-foreground sm:ps-6">
            <li>{t("CNICs of subscribers and directors (valid, legible).")}</li>
            <li>{t("Registered office lease or ownership evidence where required.")}</li>
            <li>{t("Memorandum and articles aligned to your objects and capital.")}</li>
            <li>{t("Director consent and declaration per latest formats.")}</li>
          </ul>

          <h2 className="text-xl font-semibold leading-snug text-foreground sm:text-2xl">
            {t("SECP fees Pakistan and realistic timelines")}
          </h2>
          <p className="text-base leading-relaxed text-foreground">
            {t("Schedules update; never rely on third-party fee tables alone. Cross-check the official schedule before you pay, and keep receipts inside your compliance folder.")}
          </p>
          <ul className="list-disc space-y-2 ps-5 text-base leading-relaxed text-foreground sm:ps-6">
            <li>
              {t.rich("<0>SECP fees Pakistan</0> vary with authorized capital and company category.", [(children) => <strong>{children}</strong>])}
            </li>
            <li>{t("Many straightforward filings finalize within a few working days once complete.")}</li>
            <li>{t("Name objections or queries extend the clock—respond promptly in the portal.")}</li>
          </ul>

          <h2 className="text-xl font-semibold leading-snug text-foreground sm:text-2xl">
            {t("How to register company in Pakistan through SECP online")}
          </h2>
          <p className="text-base leading-relaxed text-foreground">
            {t("The eServices workflow is built for end-to-end digital submission. Work from a checklist so you do not miss director consents or office particulars mid-session.")}
          </p>
          <h3 className="text-lg font-semibold text-foreground sm:text-xl">{t("Practical habits")}</h3>
          <ul className="list-disc space-y-2 ps-5 text-base leading-relaxed text-foreground sm:ps-6">
            <li>{t("Save drafts and double-check spellings against CNICs.")}</li>
            <li>{t("Use official PDFs only—outdated forms cause rejections.")}</li>
            <li>{t("Keep a single shared folder for the team to upload consistent versions.")}</li>
          </ul>
          <p className="text-base leading-relaxed text-foreground">
            {t.rich("The authoritative source for law, notices, and updates is <0>secp.gov.pk</0>.", [(children) => <a
              href="https://www.secp.gov.pk/"
              className="font-medium text-brand-text underline-offset-2 hover:underline"
              rel="noopener noreferrer"
              target="_blank"
            >{children}</a>])}
          </p>

          <h2 className="text-xl font-semibold leading-snug text-foreground sm:text-2xl">
            {t("FAQs – SECP Company Registration Pakistan")}
          </h2>

          <FaqList faqs={faqs} />

          <section className="rounded-xl border border-border bg-[#eef2f8] p-5 sm:p-6" aria-labelledby="cta-heading">
            <h2 id="cta-heading" className="text-xl font-semibold text-foreground sm:text-2xl">
              {t("Get help from Vakeel Diary")}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-foreground">
              {t("Need help with SECP registration? Contact Vakeel Diary today.")}
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="press inline-flex min-h-12 items-center justify-center rounded-lg bg-brand px-6 font-semibold text-brand-navy hover:bg-[#ffa02e]"
              >
                {t("Contact us")}
              </Link>
            </div>
          </section>
        </article>
      </main>
    </MarketingShell>
  );
}
