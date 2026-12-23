import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "./globals.css";
import { AppProviders } from "@/app/providers";
import { MagicLinkHashRecovery } from "@/components/auth/magic-link-hash-recovery";
import { BRAND_SEARCH_TERMS, SITE_NAME, getSiteUrl } from "@/lib/seo";

const baseUrl = getSiteUrl();

export const metadata: Metadata = {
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

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#0E1A30" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-PK" suppressHydrationWarning>
      <body className="antialiased">
        <AppProviders>
          <Suspense fallback={null}>
            <MagicLinkHashRecovery />
          </Suspense>
          {children}
        </AppProviders>
      </body>
    </html>
  );
}
