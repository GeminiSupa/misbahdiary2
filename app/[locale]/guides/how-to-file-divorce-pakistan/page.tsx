import Link from "@/components/i18n/link";
import { Section, Steps } from "@/components/marketing/blocks";
import { GuideList, GuidePage, SampleDraft, guideLink } from "@/components/marketing/guide";
import { pageMetadata } from "@/lib/i18n/metadata";
import { useT } from "#i18n";

const title = "How to File for Divorce in Pakistan: Talaq and Khula";
const description = "Talaq needs written notice to the Union Council and takes effect after 90 days. Khula is a Family Court case. Steps, papers and sample drafts.";
const path = "/guides/how-to-file-divorce-pakistan";

export const generateMetadata = pageMetadata({
  title: { absolute: title },
  description,
  alternates: { canonical: path },
  openGraph: { title, description, url: path, type: "article", images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Lawyer Diary" }] },
});

const FAQS = [
  { question: "Is a spoken talaq enough in Pakistan?", answer: "No. After pronouncing talaq in any form, the husband must give written notice to the Chairman of the Union Council and a copy to the wife. The talaq does not take effect until 90 days after the Chairman receives the notice." },
  { question: "What happens if the husband does not send the notice?", answer: "Section 7 of the Muslim Family Laws Ordinance 1961 makes it an offence. The punishment is simple imprisonment for up to one year, a fine of up to Rs 5,000, or both." },
  { question: "Can talaq be taken back?", answer: "Yes, during the 90 days after the notice reaches the Chairman. If it is revoked in that time, the divorce does not take effect." },
  { question: "Can a wife get khula if the husband does not agree?", answer: "Yes. She files a case in the Family Court. If the court’s attempt at reconciliation fails, it can dissolve the marriage without the husband’s consent." },
  { question: "What if the wife is pregnant?", answer: "The talaq takes effect when the 90 days end or the pregnancy ends, whichever is later." },
];

export default function DivorceGuidePage() {
  const t = useT();
  return (
    <GuidePage
      title={title}
      description={description}
      intro="A husband ends the marriage by talaq with written notice to the Union Council. A wife asks the Family Court for khula. Both have steps you cannot skip."
      path={path}
      crumb="Divorce"
      updated="2026-12-26"
      faqs={FAQS}
      parts={[{ id: "talaq", label: "Talaq" }, { id: "khula", label: "Khula" }, { id: "papers", label: "Papers" }, { id: "drafts", label: "Sample drafts" }, { id: "rights", label: "Rights after divorce" }, { id: "judgments", label: "Judgments" }]}
      related={[
        { href: "/blog/khula-pakistan-how-wife-can-file", label: "Khula: how a wife can file" },
        { href: "/blog/child-custody-pakistan-mother-father-rights", label: "Child custody: rights of mother and father" },
        { href: "/blog/maintenance-haq-mehr-pakistan-wife-children", label: "Maintenance and haq mehr" },
        { href: "/blog/legal-notice-pakistan-format-sample", label: "Legal notice: format and sample" },
        { href: "/blog/succession-certificate-pakistan-nadra", label: "Succession certificate from NADRA" },
        { href: "/overseas", label: "Hire a lawyer in Pakistan from abroad" },
        { href: "/guides/criminal-bail-application-pakistan", label: "Bail guide" },
      ]}
    >
      <Section title="Which way applies to you?">
        <ul className="space-y-3">
          <li>{t.rich("<0>Talaq</0> is given by the husband. It goes through the Union Council.", [(children) => <strong>{children}</strong>])}</li>
          <li>{t.rich("<0>Khula</0> is asked for by the wife. It goes through the Family Court.", [(children) => <strong>{children}</strong>])}</li>
          <li>{t.rich("<0>Delegated talaq</0> is used by the wife when the nikahnama gives her the right to divorce. The same Union Council notice applies.", [(children) => <strong>{children}</strong>])}</li>
        </ul>
        <p>{t("The main laws are the Muslim Family Laws Ordinance 1961 and the Family Courts Act 1964. Section 7 has separate rules for followers of Fiqh-e-Jafria, so ask a lawyer if that applies to you.")}</p>
      </Section>

      <Section id="talaq" title="Talaq, step by step">
        <Steps
          items={[
            { title: "Pronounce talaq", text: "It can be spoken or written. Put it in writing, so there is proof of the date." },
            { title: "Send notice to the Union Council", text: "Give the Chairman written notice as soon as you can, and send a copy to the wife. Keep the postal receipts." },
            { title: "Arbitration Council", text: "Within 30 days of the notice, the Chairman forms an Arbitration Council to try to bring the two sides together." },
            { title: "Wait 90 days", text: "The talaq takes effect 90 days after the Chairman receives the notice, unless it is revoked before that. If the wife is pregnant, it waits for the later of the 90 days and the end of the pregnancy." },
            { title: "Get the certificate", text: "Ask the Union Council for the divorce certificate. You need it to update your NADRA record or to marry again." },
          ]}
        />
        <p>
          {t.rich("In November 2025 the Supreme Court said Section 7 covers every form of talaq, and that none takes effect until the 90 days have passed. <0>Read the report</0>.", [(children) => <a href="https://tribune.com.pk/story/2579724" target="_blank" rel="nofollow noopener" className={guideLink}>{children}</a>])}
        </p>
      </Section>

      <Section id="khula" title="Khula, step by step">
        <Steps
          items={[
            { title: "File the case", text: "The wife files a suit in the Family Court, usually through a lawyer. It gives the marriage details and says why the couple cannot live together." },
            { title: "Notice to the husband", text: "The court calls the husband to answer." },
            { title: "Reconciliation hearing", text: "The judge must try to settle the matter between the two sides." },
            { title: "Decree", text: "If that fails, the court dissolves the marriage. It may order the wife to return some or all of the dower. The rule is not the same in every province, so ask your lawyer." },
            { title: "Union Council", text: "The decree goes to the Union Council, which completes its own record and issues the certificate." },
          ]}
        />
      </Section>

      <Section id="papers" title="Papers to keep ready">
        <GuideList items={["CNIC copies of both people", "The nikahnama", "Passport-size photographs", "Proof of address", "The talaq notice, or the khula plaint", "Children’s B-Forms, if there are children"]} />
      </Section>

      <Section id="drafts" title="Sample drafts">
        <h3 className="text-xl font-bold">{t("Notice of talaq")}</h3>
        <SampleDraft>{`To,
The Chairman,
Union Council [Area Name]

Subject: Notice of Talaq under Section 7 of the Muslim Family Laws Ordinance 1961

Sir,

I, [Husband Name], son of [Father Name], CNIC [Number], resident of [Address], give notice that I have pronounced Talaq upon my wife, [Wife Name], daughter of [Father Name], resident of [Address], on [Date].

Please start proceedings under Section 7 of the Ordinance. A copy of this notice has been sent to my wife.

[Name]
[Signature and date]`}</SampleDraft>
        <h3 className="pt-4 text-xl font-bold">{t("Khula petition")}</h3>
        <SampleDraft>{`IN THE COURT OF THE JUDGE FAMILY COURT, [CITY]

[Wife Name], daughter of [Father Name] ... Plaintiff
Versus
[Husband Name], son of [Father Name] ... Defendant

SUIT FOR DISSOLUTION OF MARRIAGE ON THE BASIS OF KHULA

Respectfully showeth:

1. That the parties were married on [Date] at [Place]. The nikahnama is attached.
2. That the dower was fixed at [Amount], of which [Amount] has been paid.
3. That the parties cannot live together within the limits prescribed by Islam.
4. That efforts at reconciliation have failed.

Prayer:
It is respectfully prayed that a decree for dissolution of marriage on the basis of Khula may kindly be granted.

Plaintiff
Through Counsel`}</SampleDraft>
      </Section>

      <Section id="rights" title="Rights after divorce">
        <p>{t("A divorced wife may claim:")}</p>
        <GuideList items={["Unpaid dower (haq mehr)", "Maintenance during iddat", "Return of dowry articles", "Maintenance for the children", "Custody of, or time with, the children"]} />
        <p>{t("These claims are decided by the Family Court on the facts of each case.")}</p>
      </Section>

      <Section id="judgments" title="Judgments to know">
        <ul className="space-y-3">
          <li><strong>{t("Khurshid Bibi v. Muhammad Amin (PLD 1967 SC 97)")}</strong>: {t("the Supreme Court accepted that a wife can get khula through the court without the husband’s consent.")}</li>
          <li><strong>{t("Kaneez Fatima v. Wali Muhammad (PLD 1993 SC 901)")}</strong>: {t("about notice of talaq under Section 7, and whether a court can strike that section down. It is often quoted by mistake as a khula case.")}</li>
        </ul>
        <p>{t.rich("Lawyers can keep notices, hearing dates and orders for each family case in a <0>digital court diary</0>.", [(children) => <Link href="/features/court-hearing-diary" className={guideLink}>{children}</Link>])}</p>
      </Section>
    </GuidePage>
  );
}
