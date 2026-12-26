import { ContactForm } from "@/components/contact/contact-form";
import { Mail, MapPin, MessageCircle } from "lucide-react";
import Link from "@/components/i18n/link";
import { PageHero } from "@/components/marketing/blocks";
import { MarketingShell } from "@/components/marketing/shell";
import { JsonLd } from "@/components/seo/json-ld";
import { pageMetadata } from "@/lib/i18n/metadata";
import { SITE_NAME, SITE_PUBLISHER, breadcrumbs, getSiteUrl } from "@/lib/seo";
import { useT } from "#i18n";

const EMAIL = "info@ux4u.site";
const PHONE = "+92 349 0554719";
const ADDRESS = "I 16/3 Service Road East, Islamabad";

export const generateMetadata = pageMetadata({
  title: "Contact Us",
  description:
    "Contact the Lawyer Diary team in Islamabad by form, email or WhatsApp for help with your account, cases, hearings or billing.",
  alternates: { canonical: "/contact" },
});

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ContactPage",
      name: "Contact Us",
      url: `${getSiteUrl()}/contact`,
      mainEntity: {
        "@type": "Organization",
        name: SITE_PUBLISHER,
        brand: SITE_NAME,
        url: getSiteUrl(),
        email: EMAIL,
        telephone: PHONE,
        address: { "@type": "PostalAddress", streetAddress: "I 16/3 Service Road East", addressLocality: "Islamabad", addressCountry: "PK" },
      },
    },
    breadcrumbs(["Contact", "/contact"]),
  ],
};

export default function ContactPage() {
  const t = useT();
  const link = "font-semibold text-brand-text underline underline-offset-4";
  const channels = [
    { icon: MessageCircle, title: "WhatsApp", body: <a href="https://wa.me/923490554719" target="_blank" rel="noopener noreferrer" dir="ltr" className={link}>{PHONE}</a> },
    { icon: Mail, title: "Email", body: <a href={`mailto:${EMAIL}`} className={link}>{EMAIL}</a> },
    { icon: MapPin, title: "Location", body: t(ADDRESS) },
  ];
  return (
    <MarketingShell>
      <JsonLd data={structuredData} />
      <main>
        <PageHero title="Contact Us" intro="Help with your account, cases, hearings or billing. Write to us in Urdu or English." />
        <div className="mx-auto grid max-w-5xl gap-10 px-4 py-10 sm:px-6 sm:py-14 md:grid-cols-[1fr_1.3fr] md:gap-16">
          <div>
            <h2 className="text-2xl font-bold">{t("Get in Touch")}</h2>
            <ul className="mt-4">
              {channels.map(({ icon: Icon, title, body }) => (
                <li key={title} className="flex gap-4 border-t border-border py-5">
                  <Icon className="mt-0.5 h-6 w-6 shrink-0 text-brand-text" aria-hidden />
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold">{t(title)}</h3>
                    <p className="mt-0.5 break-words text-muted-foreground">{body}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="border-t border-border pt-5 text-muted-foreground">
              {t.rich("Looking for a lawyer? We cannot give legal advice. <0>Search the directory</0> and message a lawyer yourself.", [(children) => <Link href="/lawyers" className={link}>{children}</Link>])}
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-bold">{t("Send us a Message")}</h2>
            <p className="mb-5 mt-1 text-muted-foreground">{t("Fill out the form below and we'll get back to you as soon as possible.")}</p>
            <ContactForm />
          </div>
        </div>
      </main>
    </MarketingShell>
  );
}
