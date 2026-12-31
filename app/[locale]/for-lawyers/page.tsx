import Link from "@/components/i18n/link";
import { Check } from "lucide-react";
import { Crumbs, CityLinks, FaqList, FreeNote, PageHero, RelatedLinks, Section, Steps, heroPrimary, heroSecondary } from "@/components/marketing/blocks";
import { JsonLd } from "@/components/seo/json-ld";
import { MAX_OTHER_CITIES, MAX_PRACTICE_AREAS, directoryCities, practiceAreaOptions } from "@/lib/constants/directory";
import { breadcrumbs, faqPage, getSiteUrl, type Faq } from "@/lib/seo";
import { useT } from "#i18n";
import { pageMetadata } from "@/lib/i18n/metadata";

const title = "Register as a Lawyer in Pakistan: Free Listing";
const description =
  "Advocates in Pakistan can register free, show a public listing by city, court and practice area, and run their case diary in one place.";

export const generateMetadata = pageMetadata({
  title,
  description,
  alternates: { canonical: "/for-lawyers" },
  openGraph: { title, description, url: "/for-lawyers", type: "website", images: ["/og-image.png"] },
});

const CHECKLIST = [
  ["Is the licence checked?", "Only lawyers whose bar card we have compared with the bar council record get the licence badge, with the date. Listings without a check say so."],
  ["Can someone pay to rank higher?", "No. The order changes every day and nobody can buy a place."],
  ["Does it take a share of your fee?", "No. Clients call, WhatsApp or message you directly and you agree the fee between you."],
  ["Does it help after the client hires you?", "Yes. The same account has your cases, hearing dates, documents and PKR invoices."],
  ["Does it work on a phone?", "Yes. It opens in the browser on a phone or a computer."],
] as const;

const faqs: Faq[] = [
  { question: "Is it free to register as a lawyer?", answer: "Yes. The account and the public listing are both free today." },
  {
    question: "Who can have a public listing?",
    answer:
      "Advocates enrolled with a bar council in Pakistan, Azad Jammu and Kashmir or Gilgit-Baltistan, and immigration lawyers licensed in the USA, the UK or Europe. We read every listing before it is shown. The licence badge needs a bar card check.",
  },
  {
    question: "Is a public listing allowed under the Pakistan Bar Council rules?",
    answer:
      "Rule 135 of the Legal Practitioners and Bar Councils Rules 1976 bars soliciting work by advertisement but allows an ordinary directory listing. That is why listings here hold facts only, with no slogans, ratings or claims. If you are unsure, ask your bar council.",
  },
  { question: "What happens to my bar card photo?", answer: "Only our reviewer sees it. We delete the file once the review is done. Your licence number is never shown to visitors." },
  { question: "Can clients outside Pakistan contact me?", answer: "Yes. Your number is shown in international format. Say that you use WhatsApp, because clients abroad can filter for it." },
  { question: "Can I practise in more than one city?", answer: `Yes. Choose a main city and up to ${MAX_OTHER_CITIES} others. Clients searching in any of them will find you.` },
  { question: "Can I edit my listing later?", answer: "Yes. Open Public Listing and change it. City, court, practice area, language and phone changes are live at once. We read changes to your name, licence, area or qualifications first." },
  { question: "Can I remove my listing?", answer: "Yes. Open Public Listing in your account and remove it. Your cases and clients are not affected." },
];

export default function ForLawyersPage() {
  const t = useT();
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "WebPage", name: title, description, url: `${getSiteUrl()}/for-lawyers`, inLanguage: "en-PK" },
            breadcrumbs(["For lawyers", "/for-lawyers"]),
            faqPage(faqs),
          ],
        }}
      />
      <Crumbs trail={[{ label: "For lawyers" }]} />
      <main className="pt-5">
        <PageHero
          title={t("Register as a lawyer and let clients find you")}
          intro={t("Add a free public listing with your city, courts and practice areas. Clients in Pakistan and abroad call, WhatsApp or message you directly.")}
          note={<FreeNote />}
        >
          <Link href="/sign-up" className={heroPrimary}>{t("Create free account")}</Link>
          <Link href="/lawyers" className={heroSecondary}>{t("See the directory")}</Link>
        </PageHero>

        <div className="mx-auto max-w-5xl space-y-14 px-4 py-12 sm:px-6 sm:py-16">
          <Section title={t("How to get listed")}>
            <Steps
              items={[
                { title: "Create your account", text: "Enter your name and email, open the link we send you, and choose a password." },
                { title: "Name your practice", text: "A solo advocate can use their own name. You can add colleagues later." },
                {
                  title: "Fill in Public Listing",
                  text: `Open Public Listing in the menu. Choose your cities, courts, languages and up to ${MAX_PRACTICE_AREAS} practice areas, and add your phone number.`,
                },
                { title: "Add your bar card for the badge", text: "Upload a photo or PDF of your bar council card. Visitors never see it. Without it your listing has no licence badge." },
                { title: "We check it, then you are live", text: "Your listing gets its own page that you can share, and it appears in search by city, court and practice area." },
              ]}
            />
          </Section>

          <Section title={t("Looking for the best platform for lawyers in Pakistan?")}>
            <p>{t("Ask these questions about any lawyer directory or app before you join. Here are our answers.")}</p>
            <dl className="space-y-4">
              {CHECKLIST.map(([question, answer]) => (
                <div key={question} className="flex gap-3">
                  <Check className="mt-1 h-5 w-5 shrink-0 text-success" aria-hidden />
                  <div>
                    <dt className="font-semibold">{t.msg(question)}</dt>
                    <dd className="text-muted-foreground">{t.msg(answer)}</dd>
                  </div>
                </div>
              ))}
            </dl>
            <RelatedLinks links={[["/features", "See all features"], ["/security", "Security"]]} />
          </Section>

          <Section title={t("What clients can search for")}>
            <p>
              <strong>{t("Practice areas:")}</strong> {practiceAreaOptions.map((entry) => t(entry)).join(t(", "))}.
            </p>
            <p>
              <strong>{t("Cities:")}</strong> {directoryCities.map((entry) => t(entry)).join(t(", "))}.
            </p>
          </Section>

          <Section title={t("The case diary in your city")}>
            <p>{t("See your courts, the official cause list pages and answers for your city.")}</p>
            <CityLinks className="inline-flex min-h-11 items-center text-primary underline" />
          </Section>

          <Section title={t("Do you practise immigration law abroad?")}>
            <p>{t("Lawyers licensed in the USA, the UK or Europe can join for asylum and immigration work, with their own licence details, deadlines and currency.")}</p>
            <RelatedLinks links={[["/for-lawyers/immigration", "For immigration lawyers"]]} />
          </Section>

          <Section title={t("Questions advocates ask")}>
            <FaqList faqs={faqs} />
          </Section>

          <div className="rounded-xl bg-brand-soft p-6 sm:p-8">
            <h2 className="text-2xl font-bold">{t("Add your listing today")}</h2>
            <p className="mt-2 text-muted-foreground">{t("Keep your bar card near you. A photo of it gets you the licence badge.")}</p>
            <Link href="/sign-up" className={`${heroPrimary} mt-5`}>{t("Create free account")}</Link>
          </div>
        </div>
      </main>
    </>
  );
}
