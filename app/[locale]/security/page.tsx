import { Check, Minus } from "lucide-react";
import Link from "@/components/i18n/link";
import { Crumbs, PageHero, RelatedLinks, Section, Steps, heroPrimary, heroSecondary } from "@/components/marketing/blocks";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbs, getSiteUrl } from "@/lib/seo";
import { useLocale, useT } from "#i18n";
import { pageMetadata } from "@/lib/i18n/metadata";

/*
 * Lawyers rely on this page when they decide what to store here. State only what the
 * app does today, and update the page in the same change that alters the behaviour.
 */

const title = "Security and Confidentiality";
const description =
  "How Lawyer Diary keeps each law firm's records separate, who can open a case, what the AI features send out, and what we do if there is a breach.";

export const generateMetadata = pageMetadata({
  title,
  description,
  alternates: { canonical: "/security" },
  openGraph: { title, description, url: "/security", type: "website", images: ["/og-image.png"] },
});

const IN_PLACE = [
  "Each firm’s records are kept apart by rules in the database itself",
  "The app shows cases, hearings and case documents only to the right people in the firm",
  "Encrypted connections and encrypted storage",
  "AI that runs only when someone in your firm uses it",
];

const NOT_YET = [
  "Our own two-factor sign-in",
  "One button that exports everything",
  "End-to-end encryption, where even we could not read the data",
];

const ROLES = [
  { role: "Firm owner and principal partners", access: "Every case in the firm, plus accounts, payroll and firm settings." },
  { role: "Associates and of counsel", access: "Cases they created or were assigned to." },
  { role: "Paralegals and staff", access: "Cases they were assigned to." },
  { role: "Clients", access: "Only their own matters, through the client portal, if you turn it on for them." },
];

const BREACH_STEPS = [
  { title: "Stop it", text: "We close the way in, end affected sessions and replace any exposed keys." },
  { title: "Find out what was reached", text: "We work out which firms, records and dates are involved." },
  { title: "Tell the firms affected", text: "We email the firm owner without undue delay, with what happened, what was exposed and what to do next. If we do not know everything yet, we say so and write again." },
  { title: "Fix the cause", text: "We correct the fault and tell the affected firms what we changed." },
];

const linkClass = "font-semibold text-brand-text underline underline-offset-4";
const mailLink = (children: React.ReactNode) => <a href="mailto:info@ux4u.site" className={linkClass}>{children}</a>;

export default function SecurityPage() {
  const t = useT();
  const locale = useLocale();
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "WebPage", name: t(title), description: t(description), url: `${getSiteUrl()}${locale === "ur" ? "/ur" : ""}/security`, inLanguage: locale === "ur" ? "ur-PK" : "en-PK" },
            breadcrumbs(["Security", "/security"]),
          ],
        }}
      />
      <Crumbs trail={[{ label: "Security" }]} />
      <main className="pt-5">
        <PageHero
          title={t("Your clients trust you with their secrets. Here is how we keep them.")}
          intro={t("Criminal files, property disputes, agreements and court orders need more than a password. This page says what protects them today, and what we do not offer yet.")}
        >
          <Link href="/sign-up" className={heroPrimary}>{t("Create free account")}</Link>
          <a href="mailto:info@ux4u.site" className={heroSecondary}>{t("Ask a security question")}</a>
        </PageHero>

        <div className="mx-auto max-w-5xl space-y-14 px-4 py-12 sm:px-6 sm:py-16">
          <div className="grid gap-10 md:grid-cols-2">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">{t("In place today")}</h2>
              <ul className="mt-4 space-y-3">
                {IN_PLACE.map((item) => (
                  <li key={item} className="flex gap-3">
                    <Check className="mt-1 h-5 w-5 shrink-0 text-success" aria-hidden />
                    <span>{t(item)}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight">{t("Not available yet")}</h2>
              <ul className="mt-4 space-y-3">
                {NOT_YET.map((item) => (
                  <li key={item} className="flex gap-3">
                    <Minus className="mt-1 h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
                    <span>{t(item)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <Section id="firms" title={t("One firm cannot see another")}>
            <p>{t("All firms use the same database, and every record carries the firm it belongs to. The database checks that on each request from a signed-in user, so a request for another firm’s case returns nothing.")}</p>
            <p>{t("Case files are kept in private storage under your firm’s own folder. When you download a file, the app makes a link that stops working after 60 seconds.")}</p>
            <p>{t("The people who run Lawyer Diary can reach the database when it is needed to operate the service, fix a fault or answer your request.")}</p>
          </Section>

          <Section id="roles" title={t("Who sees what inside your firm")}>
            <dl className="divide-y divide-border border-y border-border">
              {ROLES.map(({ role, access }) => (
                <div key={role} className="grid gap-1 py-4 sm:grid-cols-[1fr_1.6fr] sm:gap-6">
                  <dt className="font-semibold">{t(role)}</dt>
                  <dd className="text-muted-foreground">{t(access)}</dd>
                </div>
              ))}
            </dl>
            <p>{t("The client list, files saved on a client, and invoices are shared by everyone in the firm. On the app’s screens, files saved on a case follow the limits above.")}</p>
          </Section>

          <Section id="sign-in" title={t("Signing in and two-factor authentication")}>
            <p>{t("Lawyer Diary does not have its own two-factor sign-in yet. If you want a second step today, turn on 2-Step Verification in your Google account and use “Continue with Google”.")}</p>
            <p>{t("If you lose a phone or used a shared computer, open Settings and choose “Sign out everywhere”.")}</p>
          </Section>

          <Section id="encryption" title={t("Encryption and backups")}>
            <p>{t("Data is encrypted while it travels between your device and our servers, and again where it is stored. The app is hosted on Vercel, and the database and files on Supabase. Their servers may be outside Pakistan.")}</p>
            <p>{t("Your records are not stored on your phone or laptop, so losing the device does not lose them. Still keep your own copy of originals and anything you could not replace.")}</p>
            <p>{t.rich("For the current backup arrangements, write to <0>info@ux4u.site</0>.", [mailLink])}</p>
          </Section>

          <Section id="ai" title={t("What the AI features send out")}>
            <p>{t("Nothing goes to an AI provider until someone in your firm uses an AI feature. You can run your whole practice here without it.")}</p>
            <ul className="list-disc space-y-2 ps-6">
              <li>{t.rich("<0>When you ask the assistant:</0> your messages, your name and your firm’s name, totals such as open cases and unpaid invoices, today’s hearings with case number and court, and matching passages from documents you added to AI search.", [(children) => <strong>{children}</strong>])}</li>
              <li>{t.rich("<0>When you ask for a draft or suggestions:</0> the notes you typed and the case details filled in with them.", [(children) => <strong>{children}</strong>])}</li>
              <li>{t.rich("<0>When you add a document to AI search:</0> the text you paste. Uploading a file does not send it.", [(children) => <strong>{children}</strong>])}</li>
            </ul>
            <p>{t("The provider is Google Gemini, OpenAI or Groq, and it handles what it receives under its own terms. We save your questions to the assistant and its answers in your account. Leave out names and privileged facts that should not go to an outside company.")}</p>
            <RelatedLinks links={[["/features/ai-legal-assistant", "How the AI assistant works"]]} />
          </Section>

          <Section id="your-data" title={t("Taking your data out, or deleting it")}>
            <p>{t("You can download case documents, client profiles as PDF and invoices as PDF at any time. There is no single export button yet, so ask us if you need a full copy.")}</p>
            <p>{t("Deleting a case or a client in the app also deletes the documents saved on it. To close your firm, the owner writes to us. We then delete the firm’s records, files and accounts, except anything the law requires us to keep.")}</p>
            <p>{t.rich("Send either request to <0>info@ux4u.site</0> from the email address on your account. The <1>privacy policy</1> has the full terms.", [mailLink, (children) => <Link href="/privacy" className={linkClass}>{children}</Link>])}</p>
          </Section>

          <Section id="breach" title={t("If there is a breach")}>
            <Steps items={BREACH_STEPS} />
          </Section>

          <div className="rounded-xl bg-brand-soft p-6 sm:p-8">
            <h2 className="text-2xl font-bold">{t("Found a weakness?")}</h2>
            <p className="mt-2 max-w-2xl">{t.rich("Write to <0>info@ux4u.site</0> with the steps to repeat it. Please do not open other people’s records or publish it before we have fixed it.", [mailLink])}</p>
          </div>
        </div>
      </main>
    </>
  );
}
