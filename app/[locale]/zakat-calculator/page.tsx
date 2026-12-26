import { breadcrumbs, faqPage, getSiteUrl } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";
import ZakatCalculator from "@/components/ZakatCalculator";
import { FaqList, PageHero, RelatedLinks, Section } from "@/components/marketing/blocks";
import { MarketingShell } from "@/components/marketing/shell";
import { pageMetadata } from "@/lib/i18n/metadata";

const baseUrl = getSiteUrl();

export const generateMetadata = pageMetadata({
  title: "Zakat Calculator Pakistan 2026 | Multi-Currency",
  description:
    "Free Zakat calculator for Pakistan with gold and silver nisab, fiqh views and currency conversion for PKR, USD, SAR, AED, INR, EUR and GBP.",
  alternates: {
    canonical: `${baseUrl}/zakat-calculator`,
  },
  openGraph: {
    title: "Zakat Calculator Pakistan 2026",
    description:
      "Advanced multi-currency Zakat calculator with fiqh selector and gold/silver nisab logic.",
    url: `${baseUrl}/zakat-calculator`,
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Lawyer Diary" }],
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
});

const faqs = [
  {
    question: "How is Zakat calculated in this tool?",
    answer: "The calculator totals zakatable wealth, compares it against selected nisab (gold or silver), and applies 2.5% if the nisab threshold is met.",
  },
  {
    question: "Does this Zakat calculator support PKR and other currencies?",
    answer: "Yes. It supports USD, EUR, GBP, PKR, SAR, AED, and INR, with live exchange-rate conversion.",
  },
  {
    question: "Is my Zakat data stored or tracked?",
    answer: "No. All calculations happen in your browser and data is not stored in a database.",
  },
];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: "Zakat Calculator (Multi-Currency)",
      url: `${baseUrl}/zakat-calculator`,
      applicationCategory: "FinanceApplication",
      operatingSystem: "Any",
      offers: { "@type": "Offer", price: "0", priceCurrency: "PKR" },
    },
    faqPage(faqs),
    breadcrumbs(["Zakat calculator", "/zakat-calculator"]),
  ],
};

export default function ZakatCalculatorPage() {
  return (
    <MarketingShell>
      <JsonLd data={structuredData} />
      <main>
        <PageHero title="Zakat Calculator (Multi-Currency)" intro="Calculate your Zakat using live exchange rates, configurable fiqh views, and gold/silver nisab methods." />
        <div className="sap-container py-8 sm:py-10">
          <ZakatCalculator />
        </div>
        <div className="mx-auto max-w-5xl px-4 pb-16 sm:px-6">
          <Section title="Common questions"><FaqList faqs={faqs} /></Section>
          <div className="mt-14">
            <Section title="Legal guides">
              <RelatedLinks
                links={[
                  ["/blog/succession-certificate-pakistan-nadra", "Succession certificate from NADRA"],
                  ["/blog/property-transfer-punjab-registry-mutation-tax", "Property transfer in Punjab"],
                  ["/guides", "All legal guides"],
                ]}
              />
            </Section>
          </div>
        </div>
      </main>
    </MarketingShell>
  );
}
