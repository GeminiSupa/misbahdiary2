import { LegalPageLayout } from "@/components/legal/legal-page-layout";
import { useT } from "#i18n";
import { pageMetadata } from "@/lib/i18n/metadata";

export const generateMetadata = pageMetadata({
  title: "Terms of Service",
  description:
    "Terms of Service for Lawyer Diary — governing your use of our free legal practice management platform in Pakistan.",
  alternates: { canonical: "/terms" },
});

const LAST_UPDATED = "2026-12-31";

const TOC = [
  { id: "acceptance", label: "Acceptance of terms" },
  { id: "description", label: "Description of service" },
  { id: "accounts", label: "Accounts and eligibility" },
  { id: "free-access", label: "Free access" },
  { id: "lawyer-listings", label: "Lawyer listings" },
  { id: "acceptable-use", label: "Acceptable use" },
  { id: "data-ownership", label: "Data ownership and licence" },
  { id: "disclaimer", label: "Disclaimer" },
  { id: "limitation", label: "Limitation of liability" },
  { id: "termination", label: "Termination" },
  { id: "governing-law", label: "Governing law and jurisdiction" },
  { id: "changes", label: "Changes to terms" },
  { id: "contact", label: "Contact" },
];

export default function TermsOfServicePage() {
  const t = useT();
  return (
    <LegalPageLayout
      title={t("Terms of Service")}
      lastUpdated={LAST_UPDATED}
      toc={TOC}
    >
      <p className="text-base leading-relaxed">
        {t("These Terms of Service (\"Terms\") govern your access to and use of Lawyer Diary (the \"Service\") operated by Its 4 You / UX4U. By creating an account or using the Service, you agree to be bound by these Terms. If you are using the Service on behalf of a law firm or organisation, you represent that you have authority to bind that entity.")}
      </p>

      <h2 id="acceptance">{t("1. Acceptance of terms")}</h2>
      <p>
        {t("By accessing or using Lawyer Diary, you acknowledge that you have read, understood, and agree to these Terms and our Privacy Policy. These Terms constitute a legally binding agreement between you and us under the contract law of Pakistan and the Electronic Transactions Ordinance 2002 (ETO).")}
      </p>

      <h2 id="description">{t("2. Description of service")}</h2>
      <p>
        {t("Lawyer Diary is a cloud-based legal practice management platform designed for advocates and law firms in Pakistan. It provides case management, billing and invoicing (including PKR and GST support), calendar and hearing scheduling, and related features. We reserve the right to modify, suspend, or discontinue any part of the Service with reasonable notice.")}
      </p>

      <h2 id="accounts">{t("3. Accounts and eligibility")}</h2>
      <ul>
        <li>
          {t("You must be at least 18 years old and legally capable of entering into a contract to use the Service.")}
        </li>
        <li>
          {t("You must provide accurate, current, and complete information when registering and maintain the security of your account credentials.")}
        </li>
        <li>
          {t("You are responsible for all activity under your account. Notify us immediately of any unauthorized access.")}
        </li>
        <li>
          {t("Use of the Service for legal practice in Pakistan implies that you are a qualified advocate or operate under appropriate professional authorisation where applicable.")}
        </li>
      </ul>

      <h2 id="free-access">{t("4. Free access")}</h2>
      <ul>
        <li>
          {t("Lawyer Diary, including the public lawyer listing, is free of charge at present.")}
        </li>
        <li>
          {t("We may introduce paid plans later. We will give at least 30 days' notice, and nobody is charged without first agreeing to a paid plan.")}
        </li>
        <li>
          {t("We may change, add, or retire features as the Service evolves and will provide reasonable notice of material changes.")}
        </li>
        <li>
          {t("Invoices and payment records created inside the Service relate to your own legal practice and clients; they are not charges from Lawyer Diary.")}
        </li>
      </ul>

      <h2 id="lawyer-listings">{t("5. Lawyer listings")}</h2>
      <ul>
        <li>
          {t("Only advocates enrolled with a bar council in Pakistan, and immigration lawyers and advisers licensed or registered in the country they name, may be listed, under their own name and licence.")}
        </li>
        <li>
          {t("Listings state facts only. Advocates are responsible for following the Pakistan Legal Practitioners and Bar Councils Rules, 1976, including Rule 135 on advertising. Lawyers licensed abroad follow the rules of their own bar or regulator.")}
        </li>
        <li>
          {t("Places in search results are not sold. We take no commission, referral fee or share of any legal fee.")}
        </li>
        <li>
          {t("\"Licence checked\" means we compared the details with the proof of licence and the record of the bar council, bar or regulator on the date shown. A listing without this badge has not been checked. The badge is not a recommendation, and we are not a party to any agreement between a client and an advocate.")}
        </li>
        <li>
          {t("We may send back, suspend or remove a listing that is wrong, promotional or reported to us. Advocates can remove their own listing at any time.")}
        </li>
      </ul>

      <p>
        {t("Deadlines that the Service counts for immigration cases are suggestions. The lawyer must check each one against the law and the decision.")}
      </p>

      <h2 id="acceptable-use">{t("6. Acceptable use")}</h2>
      <p>{t("You agree not to:")}</p>
      <ul>
        <li>
          {t("Use the Service for any unlawful purpose or in violation of any applicable law, including but not limited to the laws of Pakistan, the Prevention of Electronic Crimes Act 2016 (PECA), or the Electronic Transactions Ordinance 2002 (ETO).")}
        </li>
        <li>
          {t("Attempt to gain unauthorized access to the Service, other accounts, or our systems (such conduct may attract liability under PECA).")}
        </li>
        <li>
          {t("Reverse engineer, decompile, or disassemble the Service, except where expressly permitted by law.")}
        </li>
        <li>
          {t("Upload, store, or transmit content that infringes intellectual property rights, defames, harasses, or is otherwise objectionable.")}
        </li>
        <li>
          {t("Use the Service to transmit malware, spam, or conduct phishing or similar activities.")}
        </li>
      </ul>
      <p>
        {t("We reserve the right to suspend or terminate accounts that violate these terms or pose a security risk.")}
      </p>

      <h2 id="data-ownership">{t("7. Data ownership and licence")}</h2>
      <p>
        {t("You retain ownership of the data you input into the Service (client information, case files, invoices, etc.). By using the Service, you grant us a non-exclusive, royalty-free licence to host, process, and display that data solely to provide and improve the Service. We do not claim ownership of your practice data. Our handling of personal data is governed by our Privacy Policy and applicable data protection norms.")}
      </p>

      <h2 id="disclaimer">{t("8. Disclaimer")}</h2>
      <p>
        {t("The Service is provided \"as is\" and \"as available\". To the maximum extent permitted by law, we disclaim all warranties, express or implied, including merchantability, fitness for a particular purpose, and non-infringement. Lawyer Diary is a practice management tool and does not constitute legal advice. You are responsible for ensuring your use of the Service complies with your professional obligations and local regulations.")}
      </p>

      <h2 id="limitation">{t("9. Limitation of liability")}</h2>
      <p>
        {t("To the maximum extent permitted by applicable law (including the Contract Act 1872 and related laws of Pakistan), we shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including loss of profits, data, or business opportunity, arising from or related to your use of the Service. Our aggregate liability shall be limited to the fullest extent permitted by applicable law. Some jurisdictions do not allow the exclusion of certain warranties or limitation of liability; in such cases, our liability shall be limited to the fullest extent permitted by law.")}
      </p>

      <h2 id="termination">{t("10. Termination")}</h2>
      <p>
        {t("You may request account closure at any time by contacting us. We may suspend or terminate your access for violation of these Terms or for other reasons with reasonable notice where practicable. Upon termination, your right to use the Service ceases. We will retain or delete your data in accordance with our Privacy Policy and applicable law.")}
      </p>

      <h2 id="governing-law">{t("11. Governing law and jurisdiction")}</h2>
      <p>
        {t("These Terms are governed by the laws of Pakistan. Any dispute arising out of or in connection with these Terms or the Service shall be subject to the exclusive jurisdiction of the courts of Pakistan. You agree to submit to the jurisdiction of such courts.")}
      </p>

      <h2 id="changes">{t("12. Changes to terms")}</h2>
      <p>
        {t("We may update these Terms from time to time. We will notify you of material changes by posting the updated Terms on this page and updating the \"Last updated\" date. Your continued use of the Service after such changes constitutes acceptance of the revised Terms. If you do not agree, you must stop using the Service.")}
      </p>

      <h2 id="contact">{t("13. Contact")}</h2>
      <p>
        {t("For questions about these Terms of Service:")}
      </p>
      <ul>
        <li>{t("Use the contact form in the Lawyer Diary app.")}</li>
        <li>{t.rich("Email: <0>info@ux4u.site</0>.", [(children) => <a href="mailto:info@ux4u.site">{children}</a>])}</li>
      </ul>
    </LegalPageLayout>
  );
}
