import Link from "@/components/i18n/link";
import { Section, Steps } from "@/components/marketing/blocks";
import { GuideList, GuidePage, SampleDraft, guideLink } from "@/components/marketing/guide";
import { pageMetadata } from "@/lib/i18n/metadata";
import { useT } from "#i18n";

const title = "Bail in Pakistan: Before and After Arrest";
const description = "How bail works under Sections 497 and 498 CrPC: when a court can grant it, further inquiry, delay in trial, the steps, and a sample bail application.";
const path = "/guides/criminal-bail-application-pakistan";

export const generateMetadata = pageMetadata({
  title: { absolute: title },
  description,
  alternates: { canonical: path },
  openGraph: { title, description, url: path, type: "article", images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Lawyer Diary" }] },
});

const FAQS = [
  { question: "What is the difference between pre-arrest and post-arrest bail?", answer: "Pre-arrest bail protects a person who has not been arrested yet, and courts treat it as an extraordinary remedy. Post-arrest bail is for a person already in custody, under Section 497 CrPC." },
  { question: "Which court do I apply to for pre-arrest bail?", answer: "Usually the Sessions Court first, and then the High Court. Both have power under Section 498 CrPC." },
  { question: "Can bail be granted because the trial is slow?", answer: "Yes. If the trial has not ended and the accused did not cause the delay, the limit is one year in custody for an offence not punishable with death, or six months for a woman. For an offence punishable with death it is two years, or one year for a woman. There are exceptions for some repeat, dangerous and terrorism accused." },
  { question: "Can bail be cancelled?", answer: "Yes. The High Court or the Sessions Court can order a person released on bail to be arrested again." },
];

export default function BailGuidePage() {
  const t = useT();
  return (
    <GuidePage
      title={title}
      description={description}
      intro="Bail lets an accused person stay free while the case goes on. It does not decide whether they are guilty."
      path={path}
      crumb="Bail"
      updated="2026-12-26"
      faqs={FAQS}
      parts={[{ id: "types", label: "Two kinds of bail" }, { id: "grounds", label: "Grounds" }, { id: "steps", label: "Steps" }, { id: "papers", label: "Papers" }, { id: "draft", label: "Sample application" }]}
      related={[
        { href: "/blog/police-refuse-fir-pakistan-22-a-22-b", label: "When the police refuse an FIR" },
        { href: "/blog/cheque-bounce-pakistan-489-f-procedure", label: "Bounced cheque: Section 489-F" },
        { href: "/blog/check-cause-list-online-pakistan-high-courts", label: "Check the cause list" },
        { href: "/guides/how-to-file-divorce-pakistan", label: "Divorce guide" },
      ]}
    >
      <Section id="types" title="Two kinds of bail">
        <ul className="space-y-3">
          <li>{t.rich("<0>Pre-arrest bail</0> is asked for before arrest, under Section 498 CrPC. The person usually has to show that the case was made in bad faith, for example to humiliate them.", [(children) => <strong>{children}</strong>])}</li>
          <li>{t.rich("<0>Post-arrest bail</0> is asked for after arrest, under Section 497 CrPC.", [(children) => <strong>{children}</strong>])}</li>
        </ul>
        <p>{t("The FIR lists the sections of law. Your lawyer will first check whether each one is bailable or non-bailable, and what the longest sentence is.")}</p>
      </Section>

      <Section id="grounds" title="When a court can grant bail">
        <p>{t("In a non-bailable case, the court will usually refuse bail if there are reasonable grounds to believe the person committed an offence punishable with death, life imprisonment or ten years. This is called the prohibitory clause. Even then, the law leaves these openings:")}</p>
        <GuideList items={[
          "Further inquiry: the material so far does not give reasonable grounds to believe the person did it, but the case needs more inquiry. Section 497(2) says they shall then be released.",
          "The accused is under sixteen, a woman, or sick or infirm. The court may grant bail.",
          "The trial is delayed and the accused did not cause it. The time limits are in the questions below.",
        ]} />
        <p>{t("Lawyers also point to facts such as an unexplained delay in the FIR, no named role, or no recovery. These support the grounds above. They do not guarantee bail.")}</p>
        <p>{t.rich("Read the text of <0>Section 497</0> and <1>Section 498</1>.", [
          (children) => <a href="https://pakistankanoon.com/statutes.php/Code-of-Criminal-Procedure,-1898/Section-497/" target="_blank" rel="noopener" className={guideLink}>{children}</a>,
          (children) => <a href="https://pakistankanoon.com/statutes.php/Code-of-Criminal-Procedure,-1898/Section-498/" target="_blank" rel="noopener" className={guideLink}>{children}</a>,
        ])}</p>
      </Section>

      <Section id="steps" title="Steps">
        <Steps items={[
          { title: "Get a copy of the FIR", text: "It shows the sections, the date and the story of the complainant." },
          { title: "Sign a vakalatnama", text: "It lets the lawyer appear for you. If the person is in custody, the lawyer will arrange the signature." },
          { title: "File the application", text: "It goes to the court that has power in the case, with copies of the FIR and other papers." },
          { title: "Attend the hearing", text: "For pre-arrest bail, the person must appear in court. The court hears the prosecution before it decides." },
          { title: "Give the bond", text: "If bail is granted, a surety signs a bond for the amount the court fixes. The amount must not be excessive." },
          { title: "Attend every date", text: "Missing a date can end the bail and cost the surety the bond." },
        ]} />
      </Section>

      <Section id="papers" title="Papers to keep ready">
        <GuideList items={["Certified copy of the FIR", "CNIC copy of the accused", "Vakalatnama", "Orders on any earlier bail application", "Medical papers, if illness is a ground", "Surety’s CNIC and property or financial papers"]} />
        <p>{t.rich("See our <0>vakalatnama format and common mistakes</0>.", [(children) => <Link href="/blog/vakalatnama-pakistan-format-stamp-paper-common-mistakes" className={guideLink}>{children}</Link>])}</p>
      </Section>

      <Section id="draft" title="Sample bail application">
        <p>{t("Use this as a starting point only. Remove any ground that does not fit the facts.")}</p>
        <SampleDraft>{`IN THE COURT OF THE LEARNED SESSIONS JUDGE, [CITY]

Criminal Misc. Bail Application No. ________ of 20____

[Name of Accused], son of [Father's Name], resident of [Full Address] ... Petitioner

VERSUS

The State ... Respondent

CASE FIR NO: [Number]   DATED: [Date]
OFFENCE UNDER SECTION(S): [Sections] PPC
POLICE STATION: [Name of Police Station]

APPLICATION UNDER SECTION [497 / 498] CrPC FOR THE GRANT OF BAIL

RESPECTFULLY SHOWETH:

1. That the petitioner has been named in the above FIR. A copy is attached.
2. That the petitioner is innocent. [State briefly why the allegation is wrong.]
3. That there are no reasonable grounds to believe that the petitioner committed the offence, and the case is one of further inquiry under Section 497(2) CrPC, because [reasons].
4. That no earlier bail application has been filed / the earlier application was decided on [Date].
5. That the petitioner is ready to furnish surety to the satisfaction of this Honourable Court.

PRAYER:
It is respectfully prayed that the petitioner may kindly be admitted to bail till the final decision of the case.

Petitioner
Through: [Name of Advocate]`}</SampleDraft>
        <p>{t.rich("Advocates can also start a bail draft from rough notes with the <0>AI drafting assistant</0> and correct it before filing.", [(children) => <Link href="/features/ai-legal-assistant" className={guideLink}>{children}</Link>])}</p>
      </Section>
    </GuidePage>
  );
}
