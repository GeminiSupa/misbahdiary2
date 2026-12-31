import Link from "@/components/i18n/link";
import { Facebook, Linkedin, MessageCircle } from "lucide-react";
import { LogoTile } from "@/components/brand/logo";
import { WHATSAPP_URL, WhatsAppFloat } from "@/components/landing/whatsapp-button";
import { CityLinks } from "@/components/marketing/blocks";
import { LanguageSwitch } from "@/components/i18n/language-switch";
import { useT } from "#i18n";

const CONTACT_EMAIL = "info@ux4u.site";

/** `ur` is the address of the Urdu version, for articles that have one. */
const COLUMNS: { title: string; links: { label: string; href: string; ur?: string }[] }[] = [
  {
    title: "Lawyer Diary",
    links: [
      { label: "Create free account", href: "/sign-up" },
      { label: "Sign in", href: "/sign-in" },
      { label: "Client login", href: "/client-login" },
      { label: "Features", href: "/features" },
      { label: "Court hearing diary", href: "/features/court-hearing-diary" },
      { label: "Billing in PKR", href: "/features/legal-billing-pkr" },
      { label: "Client portal", href: "/features/client-portal" },
      { label: "AI assistant", href: "/features/ai-legal-assistant" },
      { label: "Law firm management", href: "/features/law-firm-management" },
      { label: "Why Vakeel Diary", href: "/blog/best-law-firm-software-pakistan-odoo-mycase-netsuite", ur: "/blog/best-law-firm-software-pakistan-urdu" },
      { label: "How to use Vakeel Diary", href: "/blog/how-to-use-vakeel-diary", ur: "/blog/how-to-use-vakeel-diary-urdu" },
      { label: "Find a lawyer", href: "/lawyers" },
      { label: "Immigration lawyers: USA, UK, Europe", href: "/immigration-lawyers" },
      { label: "Clients abroad", href: "/overseas" },
      { label: "Get listed as a lawyer", href: "/for-lawyers" },
      { label: "For immigration lawyers", href: "/for-lawyers/immigration" },
    ],
  },
  {
    title: "Help and guides",
    links: [
      { label: "Blog", href: "/blog" },
      { label: "Legal guides", href: "/guides" },
      { label: "Check the cause list", href: "/blog/check-cause-list-online-pakistan-high-courts", ur: "/blog/check-cause-list-online-pakistan-urdu" },
      { label: "How to become an advocate", href: "/blog/how-to-become-advocate-pakistan-bar-council-enrolment", ur: "/blog/how-to-become-advocate-pakistan-urdu" },
      { label: "Limitation periods", href: "/blog/limitation-periods-pakistan-appeals-suits-table" },
      { label: "Fee agreement sample", href: "/blog/lawyer-fee-agreement-format-pakistan" },
      { label: "Bounced cheque", href: "/blog/cheque-bounce-pakistan-489-f-procedure", ur: "/blog/cheque-bounce-pakistan-489-f-urdu" },
      { label: "Succession certificate", href: "/blog/succession-certificate-pakistan-nadra", ur: "/blog/succession-certificate-pakistan-nadra-urdu" },
      { label: "Property transfer", href: "/blog/property-transfer-punjab-registry-mutation-tax" },
      { label: "Bail guide", href: "/guides/criminal-bail-application-pakistan" },
      { label: "Divorce guide", href: "/guides/how-to-file-divorce-pakistan" },
      { label: "SECP registration", href: "/secp-company-registration-pakistan" },
      { label: "Zakat calculator", href: "/zakat-calculator" },
    ],
  },
  {
    title: "Courts",
    links: [
      { label: "Supreme Court", href: "https://www.supremecourt.gov.pk/" },
      { label: "Islamabad High Court", href: "https://mis.ihc.gov.pk/" },
      { label: "Lahore High Court", href: "https://lhc.gov.pk/" },
      { label: "Sindh High Court", href: "https://www.sindhhighcourt.gov.pk/" },
      { label: "Peshawar High Court", href: "https://peshawarhighcourt.gov.pk/" },
      { label: "Balochistan High Court", href: "https://bhc.gov.pk/" },
      { label: "Pakistan Bar Council", href: "https://www.pakistanbarcouncil.org/" },
    ],
  },
];

const SOCIAL = [
  { icon: Linkedin, href: "https://www.linkedin.com/company/ux4u-erp/", label: "LinkedIn" },
  { icon: Facebook, href: "https://www.facebook.com/ux4u.erpsolutions", label: "Facebook" },
  { icon: MessageCircle, href: WHATSAPP_URL, label: "WhatsApp" },
];

const linkClass = "inline-flex min-h-11 items-center text-[15px] text-white/75 hover:text-white hover:underline sm:min-h-9";

/** `whatsapp` is off in the lawyer directory, where our own button could be mistaken for the lawyer's. */
export function LandingFooter({ whatsapp = true }: { whatsapp?: boolean }) {
  const t = useT();
  return (
    <footer className="bg-brand-navy text-white">
      {whatsapp ? <WhatsAppFloat /> : null}
      <div className="mx-auto max-w-7xl px-4 pb-24 pt-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="col-span-2 lg:col-span-1">
            <Link href="/" className="inline-flex items-center gap-3">
              <LogoTile className="h-12 w-12 ring-white/20" />
              <span className="text-xl font-bold tracking-tight">{t("Lawyer Diary")}</span>
            </Link>
            <address className="mt-5 space-y-1 text-[15px] not-italic text-white/75">
              <p>{t("I 16/3 Service Road East, Islamabad")}</p>
              <a href={`mailto:${CONTACT_EMAIL}`} className={linkClass}>
                {CONTACT_EMAIL}
              </a>
              <br />
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className={linkClass}>
                {t("WhatsApp +92 349 0554719")}
              </a>
            </address>
            <div className="mt-3 flex gap-1">
              {SOCIAL.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t(label)}
                  className="-ms-3 me-3 flex h-11 w-11 items-center justify-center rounded-lg text-white/75 hover:text-brand"
                >
                  <Icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>
          {COLUMNS.map((column) => (
            <nav key={column.title} aria-label={t(column.title)} className="last:col-span-2 lg:last:col-span-1">
              <h2 className="text-base font-semibold">{t(column.title)}</h2>
              <ul className="mt-2">
                {column.links.map(({ label, href, ur }) => (
                  <li key={href}>
                    {href.startsWith("/") ? (<Link href={(t.locale === "ur" && ur) || href} className={linkClass}>
                        {t(label)}
                      </Link>) : (<a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                        {t(label)}
                      </a>)}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <nav aria-label={t("Case diary for advocates in")} className="mt-10">
          <h2 className="text-base font-semibold">{t("Case diary for advocates in")}</h2>
          <CityLinks className={linkClass} />
        </nav>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-x-6 border-t border-white/15 pt-4 text-[15px] text-white/75">
          <p>{t("Lawyer Diary by UX4U")}</p>
          <div className="flex flex-wrap items-center gap-x-6">
            <LanguageSwitch className="-ms-2.5 text-[15px] hover:text-white" />
            <Link href="/security" className={linkClass}>
              {t("Security")}
            </Link>
            <Link href="/privacy" className={linkClass}>
              {t("Privacy")}
            </Link>
            <Link href="/terms" className={linkClass}>
              {t("Terms")}
            </Link>
            <Link href="/contact" className={linkClass}>
              {t("Contact")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
