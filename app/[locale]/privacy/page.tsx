import { LegalPageLayout } from "@/components/legal/legal-page-layout";
import Link from "@/components/i18n/link";
import { useT } from "#i18n";
import { pageMetadata } from "@/lib/i18n/metadata";

export const generateMetadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "How Lawyer Diary collects, uses and protects your data, in line with PECA 2016 and Pakistani data protection norms.",
  alternates: { canonical: "/privacy" },
});

const LAST_UPDATED = "2026-12-31";

const TOC = [
  { id: "scope", label: "Scope and applicability" },
  { id: "information-collected", label: "Information we collect" },
  { id: "legal-basis", label: "Legal basis and purpose" },
  { id: "retention", label: "Data retention" },
  { id: "third-parties", label: "Third-party services" },
  { id: "security", label: "Security measures" },
  { id: "your-rights", label: "Your rights" },
  { id: "cross-border", label: "Cross-border transfers" },
  { id: "contact", label: "Contact us" },
];

export default function PrivacyPolicyPage() {
  const t = useT();
  return (
    <LegalPageLayout
      title={t("Privacy Policy")}
      lastUpdated={LAST_UPDATED}
      toc={TOC}
    >
      <p className="text-base leading-relaxed">
        {t("This Privacy Policy explains how Lawyer Diary (\"we\", \"us\", \"our\") — operated by Its 4 You / UX4U — collects, uses, stores, and protects your personal data when you use our website and services. We are committed to protecting your privacy in line with applicable laws of Pakistan, including the Prevention of Electronic Crimes Act 2016 (PECA) and the Electronic Transactions Ordinance 2002 (ETO), as well as emerging norms under the draft Personal Data Protection Bill.")}
      </p>

      <h2 id="scope">{t("1. Scope and applicability")}</h2>
      <p>
        {t("This policy applies to all users of Lawyer Diary in Pakistan and elsewhere. By using our Service, you consent to the practices described herein. If you do not agree, please do not use the Service.")}
      </p>

      <h2 id="information-collected">{t("2. Information we collect")}</h2>
      <p>{t("We collect the following categories of data:")}</p>
      <ul>
        <li>
          {t.rich("<0>Account and profile data:</0> Name, email address, phone number, and firm affiliation used to create and manage your account.", [(children) => <strong>{children}</strong>])}
        </li>
        <li>
          {t.rich("<0>Practice data:</0> Client names, case details, court information, invoices, and other data you input while using the Service.", [(children) => <strong>{children}</strong>])}
        </li>
        <li>
          {t.rich("<0>Public lawyer listings (optional):</0> If an advocate asks to be listed, we publish their name, enrolment, city, area, courts, practice areas, languages, qualifications and phone number. The licence number is used only for checking and is never published. The bar card file is stored privately and deleted once we have reviewed it. Removing the listing deletes these details.", [(children) => <strong>{children}</strong>])}
        </li>
        <li>
          {t.rich("<0>Messages to listed lawyers:</0> When you message a lawyer from their listing, we store your name, email address or phone number, location and messages, and show them to that lawyer. We email you a private link to the conversation. Anyone with the link can read it, so do not share it. You or the lawyer can delete the conversation at any time.", [(children) => <strong>{children}</strong>])}
        </li>
        <li>
          {t.rich("<0>Immigration enquiries and cases:</0> If you write to an immigration lawyer, you may add your language, an important date, whether the person is in detention and a safe way to contact you. Only that lawyer sees it. Law firms may keep sensitive details of an asylum case, such as nationality and grounds. Only the team of that case can open them.", [(children) => <strong>{children}</strong>])}
        </li>
        <li>
          {t.rich("<0>Notifications on your devices (optional):</0> If you turn them on, we store an address or key for that browser or phone. The text on the lock screen never contains names or case details. Turning them off or signing out deletes it.", [(children) => <strong>{children}</strong>])}
        </li>
        <li>
          {t.rich("<0>Online signatures:</0> When someone signs a document through a private link, we store their name, drawn signature, the time, IP address and device, and show this record to the law firm and to anyone who has the link.", [(children) => <strong>{children}</strong>])}
        </li>
        <li>
          {t.rich("<0>Payment links and payroll:</0> We store the account details a firm shows its clients, the transaction numbers clients send, and the salary details a firm enters for its staff. Clients pay the firm directly from their own bank or wallet. We never see their bank login or card number.", [(children) => <strong>{children}</strong>])}
        </li>
        <li>
          {t.rich("<0>Technical and usage data:</0> IP address, device type, browser information, and logs for security, operations, and product improvement.", [(children) => <strong>{children}</strong>])}
        </li>
      </ul>

      <h2 id="legal-basis">{t("3. Legal basis and purpose")}</h2>
      <p>{t("We process your data for the following purposes:")}</p>
      <ul>
        <li>{t("Providing authentication, access, and core product features.")}</li>
        <li>{t("Firm onboarding and team management.")}</li>
        <li>{t("Checking and publishing lawyer listings, with the advocate's consent.")}</li>
        <li>{t("Preventing fraud, abuse, and unauthorized access (PECA compliance).")}</li>
        <li>{t("Fulfilling legal obligations and responding to lawful requests.")}</li>
        <li>{t("Operating, securing, and improving the Service.")}</li>
      </ul>

      <h2 id="retention">{t("4. Data retention")}</h2>
      <p>
        {t("We retain your data only as long as necessary to provide the Service, comply with legal obligations (including under PECA and court orders), or resolve disputes. Upon account deletion, we remove or anonymize your data within a reasonable period, except where retention is required by law.")}
      </p>

      <h2 id="third-parties">{t("5. Third-party services")}</h2>
      <p>
        {t("We use service providers only where needed to operate requested features:")}
      </p>
      <ul>
        <li>
          {t.rich("<0>Supabase</0> — authentication and database (data may be stored in cloud infrastructure).", [(children) => <strong>{children}</strong>])}
        </li>
        <li>
          {t.rich("<0>Vercel</0> — website and application hosting.", [(children) => <strong>{children}</strong>])}
        </li>
        <li>
          {t.rich("<0>Google Gemini, OpenAI, or Groq</0> — artificial intelligence processing when an authorised user actively uses an AI feature. Questions, prompts, and relevant document excerpts may be sent to the configured provider.", [(children) => <strong>{children}</strong>])}
        </li>
        <li>
          {t.rich("<0>Resend</0> — transactional account, invitation, notification, and client-portal email delivery when configured.", [(children) => <strong>{children}</strong>])}
        </li>
      </ul>
      <p>
        {t("Notifications in a browser travel through the service of its maker, such as Google, Mozilla or Apple, in encrypted form.")}
      </p>
      <p>
        {t("We do not sell personal data or use advertising trackers inside the Lawyer Diary application. Providers may process data outside Pakistan under their own data processing terms.")}
      </p>

      <h2 id="security">{t("6. Security measures")}</h2>
      <p>
        {t("We implement technical and organizational measures to protect your data against unauthorized access, alteration, disclosure, or destruction, in line with requirements under PECA 2016. This includes encryption in transit and at rest, access controls, and secure development practices.")}
      </p>
      <p>
        {t.rich("The <0>security page</0> explains how this works in the app.", [(children) => <Link href="/security">{children}</Link>])}
      </p>

      <h2 id="your-rights">{t("7. Your rights")}</h2>
      <p>{t("You have the right to:")}</p>
      <ul>
        <li>{t("Access and receive a copy of your personal data.")}</li>
        <li>{t("Correct inaccurate or incomplete data.")}</li>
        <li>{t("Request deletion of your data, subject to legal retention.")}</li>
        <li>{t("Withdraw consent where processing is consent-based.")}</li>
        <li>{t("Lodge a complaint with a relevant authority in Pakistan.")}</li>
      </ul>
      <p>
        {t("To exercise these rights, contact us via the app's contact page or the email provided below.")}
      </p>

      <h2 id="cross-border">{t("8. Cross-border transfers")}</h2>
      <p>
        {t("Your data may be processed on servers outside Pakistan. Where we transfer data internationally, we ensure appropriate safeguards in accordance with applicable law, including any future requirements under the Personal Data Protection Bill when enacted.")}
      </p>

      <h2 id="contact">{t("9. Contact us")}</h2>
      <p>
        {t("For questions about this Privacy Policy or to exercise your rights:")}
      </p>
      <ul>
        <li>{t("Use the contact form in the Lawyer Diary app.")}</li>
        <li>{t.rich("Email: <0>info@ux4u.site</0>.", [(children) => <a href="mailto:info@ux4u.site">{children}</a>])}</li>
      </ul>
      <p>
        {t("We will respond to your request within a reasonable time as required by applicable law.")}
      </p>
    </LegalPageLayout>
  );
}
