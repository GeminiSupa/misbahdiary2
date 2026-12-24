import Link from "@/components/i18n/link";
import { JsonLd } from "@/components/seo/json-ld";
import { SITE_NAME, SITE_PUBLISHER, getSiteUrl } from "@/lib/seo";
import { FileText, Scale, CheckCircle2, AlertCircle, BookOpen, ShieldCheck, ChevronRight } from "lucide-react";
import { useT } from "#i18n";
import { pageMetadata } from "@/lib/i18n/metadata";

const metadata = {
  title: "How to File Divorce in Pakistan (2026 Guide)",
  description: "A comprehensive guide on divorce laws in Pakistan, including Talaq and Khula procedures, required documents, court process, and sample drafts.",
  alternates: { canonical: "/guides/how-to-file-divorce-pakistan" },
};
export const generateMetadata = pageMetadata(metadata);

const pageUrl = `${getSiteUrl()}/guides/how-to-file-divorce-pakistan`;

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

export default function DivorceGuidePage() {
  const t = useT();
  return (
    <div className="sap-shell min-h-screen bg-slate-50 dark:bg-[#070B12]">
      <JsonLd data={articleLd} />
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-slate-900 py-16 sm:py-24">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:20px_20px]" />
        </div>
        <div className="sap-container relative">
          <div className="mx-auto max-w-3xl text-center space-y-6">
            <div className="inline-flex items-center rounded-full bg-teal-500/10 px-3 py-1 text-sm font-bold text-teal-400 border border-teal-500/20">
              {t("2026 Legal Guide")}
            </div>
            <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl md:text-6xl">
              {t.rich("How to File Divorce in <0>Pakistan</0>", [(children) => <span className="text-teal-400">{children}</span>])}
            </h1>
            <p className="text-lg text-slate-300 sm:text-xl">
              {t("A complete step-by-step procedure for Talaq and Khula, including sample drafts and legal requirements.")}
            </p>
          </div>
        </div>
      </div>

      <div className="sap-container py-12 md:py-20">
        <div className="grid min-w-0 gap-12 lg:grid-cols-[minmax(0,1fr)_320px]">
          {/* Main Content */}
          <article className="prose prose-slate min-w-0 max-w-none dark:prose-invert">
            <section className="sap-card bg-card p-6 sm:p-8 space-y-6 mb-12">
              <p className="text-lg leading-relaxed text-muted-foreground">
                {t("Divorce in Pakistan is governed primarily by the **Muslim Family Laws Ordinance 1961** and related family laws. Whether initiated by the husband through Talaq or by the wife through Khula, the process involves legal notices, reconciliation proceedings, and court procedures.")}
              </p>
              
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-border/60 bg-muted/30 p-4">
                  <h3 className="flex items-center gap-2 text-base font-bold m-0 mb-2">
                    <BookOpen className="h-4 w-4 text-primary" />{" "}{t("What you'll learn")}
                  </h3>
                  <ul className="m-0 list-none space-y-1 p-0 text-sm">
                    <li>{t("• Divorce laws & frameworks")}</li>
                    <li>{t("• Talaq & Khula procedures")}</li>
                    <li>{t("• Required documentation")}</li>
                    <li>{t("• Step-by-step court process")}</li>
                  </ul>
                </div>
                <div className="rounded-xl border border-border/60 bg-muted/30 p-4">
                  <h3 className="flex items-center gap-2 text-base font-bold m-0 mb-2">
                    <FileText className="h-4 w-4 text-primary" />{" "}{t("Practical Tools")}
                  </h3>
                  <ul className="m-0 list-none space-y-1 p-0 text-sm">
                    <li>{t("• Sample divorce applications")}</li>
                    <li>{t("• Legal rights analysis")}</li>
                    <li>{t("• Custody & Maintenance info")}</li>
                    <li>{t("• Important court judgments")}</li>
                  </ul>
                </div>
              </div>
            </section>

            <h2 id="laws" className="flex items-center gap-3 text-2xl font-black">
              <Scale className="h-6 w-6 text-primary" />{" "}{t("Understanding Divorce Laws")}
            </h2>
            <p>{t("In Pakistan, divorce can occur through several legal methods, primarily categorized by who initiates the process.")}</p>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="sap-card p-6 border-s-4 border-s-blue-500">
                <h3 className="text-lg font-bold mt-0">{t("1. Talaq (By Husband)")}</h3>
                <p className="text-sm text-muted-foreground">
                  {t("A Muslim husband has the legal right to pronounce Talaq. However, verbal divorce alone is not sufficient for legal recognition. He must notify the Union Council to complete the 90-day reconciliation period.")}
                </p>
              </div>
              <div className="sap-card p-6 border-s-4 border-s-purple-500">
                <h3 className="text-lg font-bold mt-0">{t("2. Khula (By Wife)")}</h3>
                <p className="text-sm text-muted-foreground">
                  {t("A wife may seek dissolution of marriage through Khula if she cannot continue the marriage within Islamic limits. This is granted through the Family Court when mutual reconciliation fails.")}
                </p>
              </div>
            </div>

            <h2 className="text-2xl font-black mt-12">{t("The Legal Framework")}</h2>
            <p>{t("The primary laws regulating family matters in Pakistan include:")}</p>
            <ul>
              <li><strong>{t("Muslim Family Laws Ordinance 1961")}</strong></li>
              <li><strong>{t("Family Courts Act 1964")}</strong></li>
              <li><strong>{t("West Pakistan Family Courts Rules")}</strong></li>
            </ul>

            <div className="bg-primary/5 border border-primary/20 rounded-2xl p-6 my-10">
              <h3 className="flex items-center gap-2 text-primary font-bold m-0 mb-4">
                <ShieldCheck className="h-5 w-5" />{" "}{t("Step-by-Step Procedure for Talaq")}
              </h3>
              <div className="space-y-6">
                {[
                  { step: "1", title: "Pronouncement", desc: "The husband pronounces Talaq verbally or in writing (Written is strongly recommended for evidence)." },
                  { step: "2", title: "Notice to Union Council", desc: "Written notice must be sent to the Chairman of the Union Council and a copy provided to the wife." },
                  { step: "3", title: "Reconciliation", desc: "The Union Council forms an Arbitration Council to attempt reconciliation. This lasts 90 days." },
                  { step: "4", title: "Certificate", desc: "If reconciliation fails, a Divorce Effectiveness Certificate is issued as final legal proof." }
                ].map((s, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-sm">
                      {t(s.step)}
                    </div>
                    <div>
                      <h4 className="font-bold m-0 text-foreground">{t(s.title)}</h4>
                      <p className="text-sm m-0 text-muted-foreground mt-1">{t(s.desc)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <h2 id="sample-talaq" className="text-2xl font-black mt-12">{t("Sample Talaq Application Draft")}</h2>
            <div className="relative">
              <pre lang="en" dir="ltr" className="bg-slate-950 text-slate-200 p-6 rounded-xl overflow-x-auto text-sm leading-relaxed border border-white/10 shadow-xl">
{t("To,\nThe Chairman,\nUnion Council [Area Name]\n\nSubject: Notice of Talaq Under Section 7 of Muslim Family Laws Ordinance 1961\n\nSir,\n\nI, [Husband Name], son of [Father Name], resident of [Address], hereby notify \nthat I have pronounced Talaq upon my wife, [Wife Name], daughter of [Father Name], \non [Date].\n\nYou are requested to initiate reconciliation proceedings as required under law.\n\nCopy of this notice has been sent to my wife.\n\nRegards,\n[Name]\n[Signature]")}
              </pre>
            </div>

            <h2 id="khula" className="text-2xl font-black mt-12">{t("Procedure for Khula (By Wife)")}</h2>
            <p>{t("Unlike Talaq, Khula requires a judicial decree from the Family Court.")}</p>
            <ol>
              <li>{t.rich("<0>Hire a Family Lawyer:</0> Prepare and file the Khula suit.", [(children) => <strong>{children}</strong>])}</li>
              <li>{t.rich("<0>Filing the Suit:</0> Present marriage details, grounds for Khula, and failure of reconciliation.", [(children) => <strong>{children}</strong>])}</li>
              <li>{t.rich("<0>Court Notices:</0> The court issues notices to the husband.", [(children) => <strong>{children}</strong>])}</li>
              <li>{t.rich("<0>Reconciliation Attempt:</0> The judge must attempt to reconcile the parties.", [(children) => <strong>{children}</strong>])}</li>
              <li>{t.rich("<0>Decree of Khula:</0> If reconciliation fails, the court grants the decree.", [(children) => <strong>{children}</strong>])}</li>
            </ol>

            <h2 id="sample-khula" className="text-2xl font-black mt-12">{t("Sample Khula Petition Draft")}</h2>
            <div className="relative">
              <pre lang="en" dir="ltr" className="bg-slate-950 text-slate-200 p-6 rounded-xl overflow-x-auto text-sm leading-relaxed border border-white/10 shadow-xl">
{t("IN THE COURT OF FAMILY JUDGE\n\nPlaintiff: [Mst. Wife Name]\nVersus\nDefendant: [Husband Name]\n\nSUIT FOR DISSOLUTION OF MARRIAGE ON THE BASIS OF KHULA\n\nRespectfully Sheweth:\n\n1. That the marriage between the parties was solemnized on [Date].\n2. That the parties cannot live together within the limits prescribed by Islam.\n3. That reconciliation efforts have failed.\n4. That the plaintiff seeks dissolution of marriage through Khula.\n\nPrayer:\nIt is respectfully prayed that decree for dissolution of marriage \non basis of Khula may kindly be granted.\n\nPlaintiff\nThrough Counsel")}
              </pre>
            </div>

            <h2 className="text-2xl font-black mt-12">{t("Important Judgments")}</h2>
            <div className="space-y-4">
              <div className="sap-card p-5 bg-muted/20">
                <h4 className="m-0 font-bold text-primary">{t("Khurshid Bibi v. Muhammad Amin (PLD 1967 SC 97)")}</h4>
                <p className="text-sm m-0 mt-1">{t("Established the independent right of a woman to seek Khula through judicial intervention.")}</p>
              </div>
              <div className="sap-card p-5 bg-muted/20">
                <h4 className="m-0 font-bold text-primary">{t("Kaneez Fatima v. Wali Muhammad (PLD 1993 SC 901)")}</h4>
                <p className="text-sm m-0 mt-1">{t("Reaffirmed that forcing a woman to remain in a hateful marriage is against Islamic principles.")}</p>
              </div>
            </div>

            <h2 className="text-2xl font-black mt-12">{t("Rights After Divorce")}</h2>
            <p>{t("A divorced wife in Pakistan is entitled to several legal protections:")}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                "Deferred dower (Haq Mehr)",
                "Maintenance during iddat period",
                "Child maintenance (if applicable)",
                "Custody rights (Hizanat)"
              ].map((r, i) => (
                <div key={i} className="flex items-center gap-2 text-sm font-semibold">
                  <CheckCircle2 className="h-4 w-4 text-teal-500" /> {t(r)}
                </div>
              ))}
            </div>
          </article>

          {/* Sidebar */}
          <div className="space-y-8">
            <aside className="sticky top-24 space-y-6">
              <div className="sap-card p-6 bg-primary text-primary-foreground">
                <h3 className="text-lg font-bold mb-3">{t("Need Legal Help?")}</h3>
                <p className="text-sm opacity-90 mb-6">
                  {t("Consult with expert family lawyers in your city to ensure your rights are protected.")}
                </p>
                <div className="space-y-3">
                  <Link href="/lawyers-in-islamabad" className="flex items-center justify-between rounded-lg bg-white/10 p-3 text-xs font-bold hover:bg-white/20 transition-colors">
                    {t("Lawyers in Islamabad")}{" "}<ChevronRight className="h-4 w-4" />
                  </Link>
                  <Link href="/lawyers-in-lahore" className="flex items-center justify-between rounded-lg bg-white/10 p-3 text-xs font-bold hover:bg-white/20 transition-colors">
                    {t("Lawyers in Lahore")}{" "}<ChevronRight className="h-4 w-4" />
                  </Link>
                  <Link href="/lawyers-in-karachi" className="flex items-center justify-between rounded-lg bg-white/10 p-3 text-xs font-bold hover:bg-white/20 transition-colors">
                    {t("Lawyers in Karachi")}{" "}<ChevronRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="sap-card p-6">
                <h3 className="text-lg font-bold mb-4">{t("Required Documents")}</h3>
                <ul className="space-y-3 m-0 p-0 list-none">
                  {[
                    "CNIC copies of both parties",
                    "Original Nikahnama (Marriage Contract)",
                    "Passport-sized photographs",
                    "Proof of address",
                    "Talaq notice or Khula plaint"
                  ].map((d, i) => (
                    <li key={i} className="flex gap-2 text-xs font-medium text-muted-foreground leading-snug">
                      <FileText className="h-4 w-4 shrink-0 text-primary" /> {t(d)}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="sap-card p-6 bg-slate-50 dark:bg-slate-900 border-dashed">
                <h3 className="flex items-center gap-2 text-lg font-bold mb-4">
                  <AlertCircle className="h-5 w-5 text-amber-500" />{" "}{t("Pro Tips")}
                </h3>
                <ul className="space-y-3 m-0 p-0 list-none text-xs text-muted-foreground leading-relaxed">
                  <li>{t("• Verbal Talaq is religiously valid but legally incomplete without notice.")}</li>
                  <li>{t("• Always keep postage receipts of the notices sent.")}</li>
                  <li>{t("• Reconciliation is mandatory under Section 7.")}</li>
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
