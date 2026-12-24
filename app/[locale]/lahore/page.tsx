import Link from "@/components/i18n/link";
import { JsonLd } from "@/components/seo/json-ld";
import { useT } from "#i18n";
import { pageMetadata } from "@/lib/i18n/metadata";

export const generateMetadata = pageMetadata({
  title: { absolute: "Lawyer Diary in Lahore (LHC) — Case & Hearing Management" },
  description:
    "Case management for advocates in Lahore. Track matters, Lahore High Court (LHC) hearings, client updates, and PKR billing in one workspace.",
  alternates: { canonical: "/lahore" },
});

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: "Lawyer Diary in Lahore (LHC)",
  description:
    "Case management for advocates in Lahore. Track matters, Lahore High Court (LHC) hearings, client updates, and PKR billing in one workspace.",
  about: [
    { "@type": "Thing", name: "Lahore High Court (LHC)" },
    { "@type": "Thing", name: "Case management" },
    { "@type": "Thing", name: "Court hearings" },
  ],
};

export default function LahoreLandingPage() {
  const t = useT();
  return (
    <div className="sap-shell">
      <JsonLd id="lahore-jsonld" data={jsonLd} />

      <div className="sap-container py-10 sm:py-12">
        <div className="mx-auto max-w-3xl space-y-8">
          <header className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              {t("Lahore • LHC workflow")}
            </p>
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              {t("Case management for advocates in Lahore (Lahore High Court)")}
            </h1>
            <p className="text-base text-muted-foreground sm:text-lg">
              {t("Keep your LHC dates, matter history, and client follow-ups organized — with PKR billing and a client portal.")}
            </p>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <Link className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-primary px-5 text-sm font-bold text-primary-foreground" href="/sign-up">
                {t("Create free account")}
              </Link>
              <Link className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-border bg-background px-5 text-sm font-bold text-foreground" href="/blog/digital-lawyer-diary-pakistan">
                {t("Read the digital diary guide")}
              </Link>
            </div>
          </header>

          <section className="sap-card">
            <div className="sap-card-body space-y-4">
              <h2 className="text-xl font-bold">{t("Built for Lahore practice realities")}</h2>
              <ul className="list-disc space-y-2 ps-5 text-sm text-muted-foreground">
                <li>
                  {t.rich("<0>Hearing discipline:</0> track next date, reason, and preparation notes in one place.", [(children) => <strong className="text-foreground">{children}</strong>])}
                </li>
                <li>
                  {t.rich("<0>Matter history:</0> avoid losing context across adjournments and long gaps.", [(children) => <strong className="text-foreground">{children}</strong>])}
                </li>
                <li>
                  {t.rich("<0>Client updates:</0> keep what was communicated documented and easy to reference.", [(children) => <strong className="text-foreground">{children}</strong>])}
                </li>
                <li>
                  {t.rich("<0>PKR billing:</0> invoices, payments, outstanding — without separate spreadsheets.", [(children) => <strong className="text-foreground">{children}</strong>])}
                </li>
              </ul>
            </div>
          </section>

          <section className="sap-card">
            <div className="sap-card-body space-y-4">
              <h2 className="text-xl font-bold">{t("Quick links")}</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <Link className="rounded-xl border border-border bg-background/60 p-4 text-sm font-semibold hover:bg-muted/30" href="/cases">
                  {t("Matters")}
                </Link>
                <Link className="rounded-xl border border-border bg-background/60 p-4 text-sm font-semibold hover:bg-muted/30" href="/calendar">
                  {t("Hearings calendar")}
                </Link>
                <Link className="rounded-xl border border-border bg-background/60 p-4 text-sm font-semibold hover:bg-muted/30" href="/billing">
                  {t("Billing (PKR)")}
                </Link>
                <Link className="rounded-xl border border-border bg-background/60 p-4 text-sm font-semibold hover:bg-muted/30" href="/blog">
                  {t("Blog")}
                </Link>
              </div>
            </div>
          </section>

          <section className="sap-card">
            <div className="sap-card-body space-y-4">
              <h2 className="text-xl font-bold">{t("FAQs — Lawyer Diary in Lahore")}</h2>
              <div className="space-y-3 text-sm text-muted-foreground">
                <div>
                  <p className="font-semibold text-foreground">{t("Does this help with Lahore High Court hearing management?")}</p>
                  <p>{t("Yes — hearings, next dates, and matter context are tracked together so you don’t lose the thread.")}</p>
                </div>
                <div>
                  <p className="font-semibold text-foreground">{t("Can my juniors and staff collaborate?")}</p>
                  <p>{t("Yes — you can assign matters and keep one shared timeline for the whole team.")}</p>
                </div>
                <div>
                  <p className="font-semibold text-foreground">{t("Is it useful for a solo advocate in Lahore?")}</p>
                  <p>{t("Yes — start with active matters first, then add the rest gradually.")}</p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
