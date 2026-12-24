import Link from "@/components/i18n/link";
import { JsonLd } from "@/components/seo/json-ld";
import { SITE_NAME, SITE_PUBLISHER, getSiteUrl } from "@/lib/seo";
import { FileText, Scale, ShieldAlert, AlertCircle, ChevronRight } from "lucide-react";
import { useT } from "#i18n";
import { pageMetadata } from "@/lib/i18n/metadata";

const metadata = {
  title: "Bail Application Procedure in Pakistan (2026)",
  description: "A comprehensive guide on filing pre-arrest and post-arrest bail applications in Pakistan, including sample drafts and legal requirements under CrPC.",
  alternates: { canonical: "/guides/criminal-bail-application-pakistan" },
};
export const generateMetadata = pageMetadata(metadata);

const pageUrl = `${getSiteUrl()}/guides/criminal-bail-application-pakistan`;

const articleLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: metadata.title,
  description: metadata.description,
  image: `${getSiteUrl()}/og-image.png`,
  mainEntityOfPage: pageUrl,
  inLanguage: "en-PK",
  author: { "@type": "Organization", name: SITE_NAME, url: getSiteUrl() },
  publisher: { "@type": "Organization", name: SITE_PUBLISHER },
};

export default function BailGuidePage() {
  const t = useT();
  return (
    <div className="sap-shell min-h-screen bg-slate-50 dark:bg-[#070B12]">
      <JsonLd data={articleLd} />
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-slate-900 py-16 sm:py-24 text-white">
        <div className="sap-container relative">
          <div className="mx-auto max-w-3xl text-center space-y-6">
            <div className="inline-flex items-center rounded-full bg-red-500/10 px-3 py-1 text-sm font-bold text-red-400 border border-red-500/20">
              {t("Criminal Law Guide")}
            </div>
            <h1 className="text-4xl font-black tracking-tight sm:text-5xl md:text-6xl">
              {t.rich("Criminal <0>Bail</0> Procedure", [(children) => <span className="text-red-400">{children}</span>])}
            </h1>
            <p className="text-lg text-slate-300 sm:text-xl">
              {t("Complete procedure for filing Pre-Arrest and Post-Arrest bail applications in Pakistan.")}
            </p>
          </div>
        </div>
      </div>

      <div className="sap-container py-12">
        <div className="grid min-w-0 gap-12 lg:grid-cols-[minmax(0,1fr)_320px]">
          {/* Main Content */}
          <article className="prose prose-slate min-w-0 max-w-none dark:prose-invert">
            <section className="sap-card p-6 sm:p-8 mb-12">
              <h2 className="text-xl font-bold mt-0">{t("Overview")}</h2>
              <p>
                {t("In Pakistan, the right to bail is a fundamental principle of criminal justice, based on the presumption of innocence. Bail can be sought at different stages of a criminal case under the **Code of Criminal Procedure (CrPC), 1898**.")}
              </p>
              <div className="grid gap-4 sm:grid-cols-2 mt-4">
                <div className="rounded-xl border bg-blue-500/5 p-4">
                  <h4 className="font-bold text-blue-600 dark:text-blue-400 m-0">{t("Pre-Arrest Bail")}</h4>
                  <p className="text-xs m-0 mt-1">{t("Sought under Section 498 CrPC to prevent arrest in cases of mala fide intentions or ulterior motives.")}</p>
                </div>
                <div className="rounded-xl border bg-teal-500/5 p-4">
                  <h4 className="font-bold text-teal-600 dark:text-teal-400 m-0">{t("Post-Arrest Bail")}</h4>
                  <p className="text-xs m-0 mt-1">{t("Sought under Section 497 CrPC after the accused has been arrested or taken into custody.")}</p>
                </div>
              </div>
            </section>

            <h2 className="text-2xl font-black flex items-center gap-2">
              <Scale className="h-6 w-6 text-primary" />{" "}{t("Grounds for Bail")}
            </h2>
            <p>{t("Courts generally grant bail based on several factors, including:")}</p>
            <ul>
              <li>{t.rich("<0>Further Inquiry:</0> When there is no direct evidence and the case requires further investigation.", [(children) => <strong>{children}</strong>])}</li>
              <li>{t.rich("<0>Mala Fide:</0> When the FIR is registered with malicious intent or for harassment.", [(children) => <strong>{children}</strong>])}</li>
              <li>{t.rich("<0>Delay in FIR:</0> Significant unexplained delay in reporting the crime.", [(children) => <strong>{children}</strong>])}</li>
              <li>{t.rich("<0>Lack of Incriminating Material:</0> Absence of physical or forensic evidence connecting the accused to the crime.", [(children) => <strong>{children}</strong>])}</li>
              <li>{t.rich("<0>Statutory Grounds:</0> For elderly, women, or sick persons, or due to prolonged trial delays.", [(children) => <strong>{children}</strong>])}</li>
            </ul>

            <h2 id="sample-bail" className="text-2xl font-black mt-12">{t("Sample Bail Application Draft")}</h2>
            <div className="relative">
              <pre lang="en" dir="ltr" className="bg-slate-950 text-slate-200 p-6 rounded-xl overflow-x-auto text-sm leading-relaxed border border-white/10 shadow-xl">
{t("IN THE COURT OF THE LEARNED SESSIONS JUDGE, [CITY NAME]\n\nCriminal Misc. Bail Application No. ________ of 20____\n\n[Name of Accused/Petitioner]\nSon of [Father’s Name]\nResident of [Full Address]\n... Petitioner/Accused\n\nVERSUS\n\nThe State\nThrough the Station House Officer (SHO),\nPolice Station: [Name of Police Station]\n... Respondent\n\nCASE FIR NO: [Number] | DATED: [Date]\nOFFENCE UNDER SECTION(S): [e.g., 302/34, 420/468/471] PPC\nPOLICE STATION: [Name of Police Station]\n\nAPPLICATION UNDER SECTION 497/498 OF CrPC FOR THE GRANT OF BAIL.\n\nRESPECTFULLY SHOWETH:\n\n1. That the Petitioner is innocent and has been falsely implicated \n   in the instant case due to mala fide and enmity.\n2. That the allegations levelled against the petitioner are vague \n   and devoid of any incriminating material.\n3. That the case is one of \"further inquiry\" within the meaning \n   of Section 497(2) of the CrPC.\n4. That the petitioner is a law-abiding citizen and not a flight risk.\n5. That the petitioner is ready to furnish solvent surety to the \n   satisfaction of this Honourable Court.\n\nPRAYER:\nIt is most respectfully prayed that this Honourable Court may \ngraciously be pleased to grant bail to the Petitioner.\n\nPetitioner/Accused\nThrough: [Name of Advocate]")}
              </pre>
            </div>

            <h2 className="text-2xl font-black mt-12">{t("Required Documents")}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-3 p-4 rounded-xl border">
                <FileText className="h-5 w-5 text-primary shrink-0" />
                <div>
                  <h4 className="font-bold m-0 text-sm">{t("Certified Copy of FIR")}</h4>
                  <p className="text-xs text-muted-foreground m-0 mt-1">{t("The first information report is the basis of the case.")}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-xl border">
                <ShieldAlert className="h-5 w-5 text-primary shrink-0" />
                <div>
                  <h4 className="font-bold m-0 text-sm">{t("Vakalatnama")}</h4>
                  <p className="text-xs text-muted-foreground m-0 mt-1">{t("The power of attorney for your legal representative.")}</p>
                </div>
              </div>
            </div>
          </article>

          {/* Sidebar */}
          <div className="space-y-8">
            <aside className="sap-card p-6 bg-red-600 text-white">
              <h3 className="text-lg font-bold mb-3">{t("Arrested or Facing Charges?")}</h3>
              <p className="text-sm opacity-90 mb-6">
                {t("Consult with criminal defense experts in your city immediately.")}
              </p>
              <div className="space-y-2">
                <Link href="/lawyers-in-islamabad" className="flex items-center justify-between rounded-lg bg-white/10 p-3 text-xs font-bold hover:bg-white/20 transition-colors">
                  {t("Islamabad Lawyers")}{" "}<ChevronRight className="h-4 w-4" />
                </Link>
                <Link href="/lawyers-in-karachi" className="flex items-center justify-between rounded-lg bg-white/10 p-3 text-xs font-bold hover:bg-white/20 transition-colors">
                  {t("Karachi Lawyers")}{" "}<ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            </aside>

            <aside className="sap-card p-6">
              <h3 className="flex items-center gap-2 text-lg font-bold mb-4">
                <AlertCircle className="h-5 w-5 text-amber-500" />{" "}{t("Legal Disclaimer")}
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {t("This is a general template and guide. Criminal laws are highly sensitive to specific facts. Always consult a qualified advocate before filing any application in court.")}
              </p>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
