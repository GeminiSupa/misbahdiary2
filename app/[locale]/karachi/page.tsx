import Link from "@/components/i18n/link";
import { JsonLd } from "@/components/seo/json-ld";
import { useT } from "#i18n";
import { pageMetadata } from "@/lib/i18n/metadata";

export const generateMetadata = pageMetadata({
  title: { absolute: "Lawyer Diary in Karachi (SHC) — Hearings, Matters, Billing" },
  description:
    "Case management for advocates in Karachi. Track Sindh High Court (SHC) hearings, matter timelines, client updates, and PKR billing in one workspace.",
  alternates: { canonical: "/karachi" },
});

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: "Lawyer Diary in Karachi (SHC)",
  description:
    "Case management for advocates in Karachi. Track Sindh High Court (SHC) hearings, matter timelines, client updates, and PKR billing in one workspace.",
  about: [
    { "@type": "Thing", name: "Sindh High Court (SHC)" },
    { "@type": "Thing", name: "Court hearings" },
    { "@type": "Thing", name: "Client communication" },
  ],
};

export default function KarachiLandingPage() {
  const t = useT();
  return (
    <div className="sap-shell">
      <JsonLd id="karachi-jsonld" data={jsonLd} />

      <div className="sap-container py-10 sm:py-12">
        <div className="mx-auto max-w-3xl space-y-8">
          <header className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              {t("Karachi • SHC workflow")}
            </p>
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              {t("Organize SHC hearings and matter timelines for Karachi practice")}
            </h1>
            <p className="text-base text-muted-foreground sm:text-lg">
              {t("When dates move and timelines stretch, the fastest firms win by staying organized: one matter, one history, one source of truth.")}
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
              <h2 className="text-xl font-bold">{t("What Karachi advocates use it for")}</h2>
              <ul className="list-disc space-y-2 ps-5 text-sm text-muted-foreground">
                <li>
                  {t.rich("<0>Hearing readiness:</0> dates, locations, and preparation notes tied to the matter.", [(children) => <strong className="text-foreground">{children}</strong>])}
                </li>
                <li>
                  {t.rich("<0>Client trust:</0> clear updates and documented next steps, especially when timelines change.", [(children) => <strong className="text-foreground">{children}</strong>])}
                </li>
                <li>
                  {t.rich("<0>Billing clarity:</0> invoices and payments tracked in PKR to reduce disputes and delays.", [(children) => <strong className="text-foreground">{children}</strong>])}
                </li>
                <li>
                  {t.rich("<0>Team coordination:</0> assignments and shared history for faster handover.", [(children) => <strong className="text-foreground">{children}</strong>])}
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
              <h2 className="text-xl font-bold">{t("FAQs — Lawyer Diary in Karachi")}</h2>
              <div className="space-y-3 text-sm text-muted-foreground">
                <div>
                  <p className="font-semibold text-foreground">{t("Is this suitable for SHC-focused work?")}</p>
                  <p>{t("Yes — the calendar + matter timeline workflow is designed for day-to-day hearing practice.")}</p>
                </div>
                <div>
                  <p className="font-semibold text-foreground">{t("Can clients see relevant updates?")}</p>
                  <p>{t("Yes — clients can access a portal view for updates and messages, reducing repeated calls.")}</p>
                </div>
                <div>
                  <p className="font-semibold text-foreground">{t("Does it work for firms and solo advocates?")}</p>
                  <p>{t("Yes — start solo and scale to a team with role-based access.")}</p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
