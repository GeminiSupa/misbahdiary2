import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Noto_Nastaliq_Urdu } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import { AppProviders } from "@/app/providers";
import { MagicLinkHashRecovery } from "@/components/auth/magic-link-hash-recovery";
import { LOCALES, isLocale } from "@/lib/i18n/config";
import { LocaleProvider } from "@/lib/i18n/locale-provider";
import { getT } from "@/lib/i18n/server";
import { BRAND_SEARCH_TERMS, SITE_NAME, getSiteUrl } from "@/lib/seo";

const baseUrl = getSiteUrl();

const nastaliq = Noto_Nastaliq_Urdu({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-nastaliq",
  display: "swap",
  // English pages must not download it. Urdu pages fetch it as soon as the styles load.
  preload: false,
});

// No "dynamicParams = false" here: it would apply to every page below, and new articles from UX4U would
// be "not found" until the next deployment. The layout refuses unknown languages itself.
export const generateStaticParams = () => LOCALES.map((locale) => ({ locale }));

const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "Lawyer Diary – Legal Practice Management for Pakistani Law Firms",
    template: "%s | Lawyer Diary",
  },
  description:
    "Case management, billing, calendar & hearings. Modern software for law firms and solo practitioners in Pakistan.",
  keywords: [...BRAND_SEARCH_TERMS],
  verification: {
    google: "u517o2FOWT9NPw36PnH1CdDQcfXhjPetms-MjehW--E",
  },
  applicationName: SITE_NAME,
  appleWebApp: { capable: true, title: SITE_NAME, statusBarStyle: "default" },
  // PKR amounts and CNICs otherwise turn into phone links on iPhone.
  formatDetection: { telephone: false },
  // app/favicon.ico, app/icon.svg and app/apple-icon.png are linked automatically.
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_PK",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: SITE_NAME }],
  },
  twitter: { card: "summary_large_image", images: ["/og-image.png"] },
};

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  if (t.locale === "en") return metadata;
  return {
    ...metadata,
    title: { default: t("Lawyer Diary – Legal Practice Management for Pakistani Law Firms"), template: "%s | Lawyer Diary" },
    description: t(metadata.description),
    openGraph: { ...metadata.openGraph, locale: "ur_PK" },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#0E1A30" },
  ],
};

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <html
      lang={locale === "ur" ? "ur-PK" : "en-PK"}
      dir={locale === "ur" ? "rtl" : "ltr"}
      className={nastaliq.variable}
      suppressHydrationWarning
    >
      <body className="antialiased">
        <LocaleProvider locale={locale}>
          <AppProviders>
            <Suspense fallback={null}>
              <MagicLinkHashRecovery />
            </Suspense>
            {children}
          </AppProviders>
        </LocaleProvider>
      </body>
    </html>
  );
}
