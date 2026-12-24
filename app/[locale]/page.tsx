import type { Metadata, Viewport } from "next";
import { LandingPage } from "@/components/landing/landing-page";
import { JsonLd } from "@/components/seo/json-ld";
import { BLOG_POSTS, getBlogPost, inferBlogLanguage } from "@/lib/blog-posts";
import { BRAND_COLORS } from "@/lib/brand-mark";
import { BRAND_ALIASES, BRAND_SEARCH_TERMS, SITE_NAME, SITE_PUBLISHER, getSiteUrl } from "@/lib/seo";
import { useLocale } from "#i18n";
import { pageMetadata } from "@/lib/i18n/metadata";

const baseUrl = getSiteUrl();
const title = "Lawyer Diary: Free Case Management Software in Pakistan";
const description =
  "Free lawyer diary for advocates and law firms in Pakistan. Manage cases, hearings, clients and PKR invoices, or find a lawyer by city and practice area.";

export const generateMetadata = pageMetadata({
  title: { absolute: title },
  description,
  keywords: [
    ...BRAND_SEARCH_TERMS,
    "case management software Pakistan",
    "court hearing diary",
    "legal billing PKR",
  ],
  alternates: { canonical: baseUrl },
  openGraph: {
    title,
    description,
    type: "website",
    locale: "en_PK",
    url: baseUrl,
    siteName: SITE_NAME,
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Lawyer Diary logo" }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/og-image.png"] },
  robots: { index: true, follow: true, "max-image-preview": "large" },
});

export const viewport: Viewport = { themeColor: BRAND_COLORS.navy };

const faqs = [
  {
    question: "Is Lawyer Diary free?",
    answer:
      "Yes. Create an account and use cases, hearings, clients, documents and invoicing free of charge.",
  },
  {
    question: "Why choose Lawyer Diary over Odoo, MyCase or NetSuite?",
    answer:
      "It is free, made for Pakistani courts, and works in English and Urdu. Cases, hearings, PKR invoices, accounts, payroll, signing and payment links are in one place. MyCase starts at US$50 per user a month, and Odoo and NetSuite need setting up for a law firm. Prices were checked on 24 December 2026.",
  },
  {
    question: "Does it work on my phone?",
    answer:
      "Yes. Every screen is made for the phone first and also works on a desktop. Open it in your browser and add it to your home screen to use it like an app.",
  },
  {
    question: "Can I keep my court hearings and cause list dates in it?",
    answer:
      "Yes. Save each hearing with its date, time, court and notes. You see today’s and upcoming dates in order, record what happened, and add a hearing to your phone’s calendar.",
  },
  {
    question: "Can I send invoices in Pakistani rupees?",
    answer:
      "Yes. Invoices are in PKR. You can download them as PDF, record part payments, and see what is outstanding or overdue.",
  },
  {
    question: "Is it for solo lawyers or for law firms?",
    answer:
      "Both. A solo advocate can run everything from one account. A firm can add partners, associates and staff who share matters, messages and hearing dates.",
  },
  {
    question: "Is it safe to keep confidential case files here?",
    answer:
      "Each firm’s records are kept apart in the database, access inside a firm depends on the person’s role, and data is encrypted in transit and in storage. The Security page explains this and lists what we do not offer yet, such as our own two-factor sign-in.",
  },
  {
    question: "Can clients find me through Lawyer Diary?",
    answer:
      "Yes, if you add a public listing. It is free and optional. Clients can search by city, court and practice area, then call or message you directly.",
  },
  {
    question: "What does the licence badge mean?",
    answer:
      "We compared the lawyer’s bar card with the bar council record on the date shown. A listing without the badge has not been checked. The badge is not a recommendation.",
  },
  {
    question: "How do I message a lawyer?",
    answer:
      "Open the lawyer’s page and choose Send a message. Give your name and an email address or phone number. You do not need a password. You get a private link to read the reply and write back.",
  },
  {
    question: "Is Lawyer Diary the same as Vakeel Diary or Wakil Diary?",
    answer:
      "Yes. The product is called Lawyer Diary. People also search for it as Vakeel Diary, Vakil Diary or Wakil Diary, because vakeel is the Urdu word for a lawyer.",
  },
];

const organization = {
  "@type": "Organization",
  "@id": `${baseUrl}/#organization`,
  name: SITE_PUBLISHER,
  url: baseUrl,
  logo: `${baseUrl}/ux4u-logo.png`,
  email: "info@ux4u.site",
  telephone: "+923490554719",
  address: {
    "@type": "PostalAddress",
    streetAddress: "I 16/3 Service Road East",
    addressLocality: "Islamabad",
    addressCountry: "PK",
  },
  sameAs: ["https://www.facebook.com/ux4u.erpsolutions", "https://www.linkedin.com/company/ux4u-erp/"],
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    organization,
    {
      "@type": "WebSite",
      "@id": `${baseUrl}/#website`,
      name: SITE_NAME,
      alternateName: [...BRAND_ALIASES],
      url: baseUrl,
      inLanguage: ["en-PK", "ur-PK"],
      publisher: { "@id": organization["@id"] },
    },
    {
      "@type": "SoftwareApplication",
      name: SITE_NAME,
      alternateName: [...BRAND_ALIASES],
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web, Android, iOS",
      url: baseUrl,
      description,
      image: `${baseUrl}/icons/icon-512.png`,
      screenshot: `${baseUrl}/screenshots/app/dashboard-desktop.webp`,
      inLanguage: ["en-PK", "ur-PK"],
      featureList: [
        "Cases and court hearings",
        "Invoices in PKR",
        "Client portal",
        "A timer for your work",
        "Accounts and payroll",
        "Online document signing",
        "Payment links",
        "Automatic steps",
        "Public lawyer listing",
      ],
      publisher: { "@id": organization["@id"] },
      offers: { "@type": "Offer", price: "0", priceCurrency: "PKR" },
    },
    {
      "@type": "FAQPage",
      mainEntity: faqs.map(({ question, answer }) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    },
  ],
};

export default function Home() {
  const locale = useLocale();
  const articles = BLOG_POSTS.filter((post) => inferBlogLanguage(post) !== "ur")
    .slice(0, 3)
    .map((post) => (locale === "ur" && post.translation && getBlogPost(post.translation)) || post)
    .map(({ slug, title: articleTitle, description: summary, image, imageAlt }) => ({
      slug,
      title: articleTitle,
      description: summary,
      image,
      imageAlt,
    }));

  return (
    <>
      <JsonLd data={structuredData} />
      <LandingPage faqs={faqs} articles={articles} />
    </>
  );
}
