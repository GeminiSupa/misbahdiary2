import { getSiteUrl } from "@/lib/seo";
import Link from "@/components/i18n/link";
import { LandingFooter } from "@/components/landing/landing-footer";
import { useT } from "#i18n";
import { pageMetadata } from "@/lib/i18n/metadata";

const baseUrl = getSiteUrl();

export const generateMetadata = pageMetadata({
  title: "SECP Registration Help",
  description:
    "Get guidance on SECP company registration in Pakistan. Vakeel Diary can point you to the right steps and resources.",
  alternates: {
    canonical: `${baseUrl.replace(/\/$/, "")}/services/secp-registration`,
  },
  robots: { index: true, follow: true },
});

export default function SecpRegistrationServicePage() {
  const t = useT();
  return (
    <>
      <main className="mx-auto max-w-3xl px-4 pb-16 pt-8 text-base leading-relaxed text-slate-800 sm:px-6 sm:pt-10">
        <Link
          href="/secp-company-registration-pakistan"
          className="mb-6 inline-flex min-h-[44px] items-center text-sm font-medium text-slate-700 hover:text-black"
        >
          {t("← SECP company registration guide")}
        </Link>
        <h1 className="text-2xl font-bold text-black sm:text-3xl">{t("SECP registration support")}</h1>
        <p className="mt-4 text-base">
          {t.rich("This page is a starting point for teams and founders who want structured help with <0>company registration Pakistan SECP</0> steps. For official rules, fees, and forms, always confirm details on <1>secp.gov.pk</1>.", [(children) => <strong>{children}</strong>, (children) => <a
            href="https://www.secp.gov.pk/"
            className="font-medium text-[#f97316] underline-offset-2 hover:underline"
            rel="noopener noreferrer"
            target="_blank"
          >{children}</a>])}
        </p>
        <p className="mt-4 text-base">
          {t.rich("Need help from Vakeel Diary? <0>Contact us</0> or <1>create an account</1>.", [(children) => <Link href="/contact" className="font-medium text-[#f97316] underline-offset-2 hover:underline">{children}</Link>, (children) => <Link href="/sign-up" className="font-medium text-[#f97316] underline-offset-2 hover:underline">{children}</Link>])}
        </p>
      </main>
      <LandingFooter />
    </>
  );
}
