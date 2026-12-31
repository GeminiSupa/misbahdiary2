import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { notFound } from "next/navigation";
import { BadgeCheck, ChevronLeft, Mail, MessageCircle, Phone } from "lucide-react";
import { EnquiryForm } from "@/components/directory/enquiry-form";
import { JsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/ui/button";
import { getPublicListing } from "@/lib/server/lawyer-listings";
import { PAKISTAN, countryName, regionOf } from "@/lib/immigration/countries";
import { credentialFor, registerFor } from "@/lib/immigration/licences";
import { breadcrumbs, getSiteUrl } from "@/lib/seo";
import { formatDate } from "@/lib/time";
import { getT } from "#i18n";
import { localizeMetadata } from "@/lib/i18n/metadata";

/** Typed into WhatsApp for the client, who completes it. Asks for no private details. */
const FIRST_MESSAGE =
  "Assalam o alaikum. I found your listing on Lawyer Diary.\nMy name:\nI am in (city, country):\nThe matter is about:\nCity in Pakistan:\nPlease tell me your consultation fee and a good time to talk.";

/** For an asylum or immigration case. The story itself does not belong in a first message. */
const FIRST_MESSAGE_ABROAD =
  "Hello. I found your listing on Lawyer Diary.\nMy name:\nCountry of my case:\nLanguage I speak:\nDate on my last letter, or my next appointment:\nPlease tell me your fee and when we can talk.";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lawyer = await getPublicListing((await params).slug);
  if (!lawyer) return { title: "Listing not found", robots: { index: false } };
  const t = await getT();
  return localizeMetadata({
    title: t("{0}, {1} in {2}", [lawyer.full_name, t(lawyer.enrolled_as), t(lawyer.city)]),
    description: t("{0}, {1}, {2}. Practice areas: {3}.", [
      lawyer.full_name,
      t(lawyer.enrolled_as),
      t(lawyer.bar_council),
      (lawyer.services?.length ? lawyer.services : lawyer.practice_areas).map((area) => t(area)).join(t(", ")),
    ]),
    alternates: { canonical: `/lawyers/${lawyer.slug}` },
  });
}

export default async function LawyerPage({ params }: Props) {
  const t = await getT();
  const lawyer = await getPublicListing((await params).slug);
  if (!lawyer) notFound();

  const abroad = lawyer.country && lawyer.country !== PAKISTAN.code ? lawyer.country : null;
  const region = abroad ? regionOf(abroad) : null;
  const words = (list: string[] | undefined) => (list ?? []).map((entry) => t(entry)).join(t("; "));
  const limit = region ? credentialFor(region, lawyer.enrolled_as)?.limit : undefined;
  const place = abroad ? [lawyer.city, lawyer.licence_region, t(countryName(abroad))] : [t(lawyer.area), t(lawyer.city)];
  const directory = region ? `/immigration-lawyers/${region}` : "/lawyers";

  const facts: [string, string | null][] = abroad ? [
    ["Licensed by", [t(lawyer.bar_council), lawyer.licence_region].filter(Boolean).join(t(", "))],
    ["First licensed", String(lawyer.enrolment_year)],
    ["Licence ends on", lawyer.licence_expires_on ? t.date(formatDate(lawyer.licence_expires_on)) : null],
    ["Organisation", lawyer.organisation ?? null],
    ["Supervised by", lawyer.supervised_by ?? null],
    ["Kinds of case", words(lawyer.services)],
    ["Acts before", words(lawyer.courts)],
    ["Languages", `${lawyer.languages.map((entry) => t(entry)).join(t(", "))}${lawyer.interpreter ? `. ${t("Can arrange an interpreter for other languages")}` : ""}`],
    ["How you can pay", words(lawyer.fee_options)],
    ["How you can meet", words(lawyer.meeting_options)],
    ["Clients", [lawyer.whole_country ? t("From anywhere in the country") : null, lawyer.takes_detained ? t("Also people in detention") : null].filter(Boolean).join(t("; "))],
    ["Qualifications", lawyer.qualifications],
  ] : [
    ["Enrolled", `${lawyer.enrolment_year}${t(", ")}${t(lawyer.bar_council)}`],
    ["Qualifications", lawyer.qualifications],
    ["Public office", lawyer.public_office],
    ["Also practises in", lawyer.other_cities.map((entry) => t(entry)).join(t(", "))],
    ["Practice areas", lawyer.practice_areas.map((entry) => t(entry)).join(t(", "))],
    ["Courts", lawyer.courts.map((entry) => t(entry)).join(t("; "))],
    ["Languages", lawyer.languages.map((entry) => t(entry)).join(t(", "))],
  ];

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "ProfilePage",
              url: `${getSiteUrl()}/lawyers/${lawyer.slug}`,
              mainEntity: {
                "@type": "Person",
                name: lawyer.full_name,
                jobTitle: lawyer.enrolled_as,
                telephone: lawyer.phone,
                url: `${getSiteUrl()}/lawyers/${lawyer.slug}`,
                memberOf: { "@type": "Organization", name: lawyer.bar_council },
                knowsAbout: abroad ? lawyer.services : lawyer.practice_areas,
                knowsLanguage: lawyer.languages,
                address: { "@type": "PostalAddress", addressLocality: lawyer.city, addressCountry: lawyer.country ?? "PK" },
              },
            },
            breadcrumbs([abroad ? "Immigration lawyers" : "Find a lawyer", directory], [lawyer.full_name, `/lawyers/${lawyer.slug}`]),
          ],
        }}
      />
      <Link href={directory} className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-primary hover:underline">
        <ChevronLeft className="h-4 w-4" aria-hidden />{" "}{t("All lawyers")}
      </Link>

      <div className="mt-2 rounded-xl border border-border bg-card p-5 sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{lawyer.full_name}</h1>
        <p className="mt-1 text-muted-foreground">
          {[t(lawyer.enrolled_as), ...place].filter(Boolean).join(t(", "))}
        </p>
        {lawyer.licence_checked_at ? (<p className="mt-3 flex items-center gap-1.5 text-sm font-medium text-success">
            <BadgeCheck className="h-4 w-4 shrink-0" aria-hidden />{" "}{t("Licence checked {0}", [t.date(formatDate(lawyer.licence_checked_at))])}
          </p>) : (<p className="mt-3 text-sm text-muted-foreground">
            {t("We have not checked this licence. Confirm it with the {0} before you pay or share documents.", [t(lawyer.bar_council)])}
          </p>)}

        {region ? (<p className="mt-2 text-sm">
            <a href={registerFor(region, lawyer.bar_council)} target="_blank" rel="noopener noreferrer" className="font-medium text-primary underline">{t("Look this lawyer up in the official register")}</a>
          </p>) : null}
        {limit ? <p className="mt-3 rounded-lg bg-warning-soft p-3 text-sm">{t(limit)}</p> : null}
        {abroad && !lawyer.accepting_cases ? <p className="mt-3 rounded-lg bg-muted p-3 text-sm font-medium">{t("Not taking new clients at the moment.")}</p> : null}

        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <Button asChild>
            <a href={`tel:${lawyer.phone}`}>
              <Phone className="h-4 w-4" />{" "}{t("Call {0}", [lawyer.phone])}
            </a>
          </Button>
          {lawyer.phone_on_whatsapp ? (<Button asChild variant="outline">
              <a href={`https://wa.me/${lawyer.phone.slice(1)}?text=${encodeURIComponent(t(abroad ? FIRST_MESSAGE_ABROAD : FIRST_MESSAGE))}`} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="h-4 w-4" />{" "}{t("WhatsApp")}
              </a>
            </Button>) : null}
          <Button asChild variant="outline">
            <a href="#message">
              <Mail className="h-4 w-4" />{" "}{t("Send a message")}
            </a>
          </Button>
        </div>

        {abroad ? null : <p className="mt-4 text-sm text-muted-foreground">
          {t.rich("Calling from abroad? The number above works from any country. Pakistan time is UTC+5 all year. <0>Advice for clients abroad</0>", [(children) => <Link href="/overseas" className="font-medium text-primary underline">{children}</Link>])}
        </p>}

        <dl className="mt-8 divide-y divide-border border-y border-border">
          {facts.map(([label, value]) =>
            value ? (
              <div key={label} className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr]">
                <dt className="text-sm text-muted-foreground">{t(label)}</dt>
                <dd className="min-w-0 break-words">{value}</dd>
              </div>
            ) : null,
          )}
        </dl>
      </div>

      <EnquiryForm slug={lawyer.slug} lawyerName={lawyer.full_name} abroad={abroad} languages={abroad ? lawyer.languages : undefined} />

      <div className="mt-6 space-y-3 text-sm text-muted-foreground">
        <p>
          {abroad ? t("The lawyer wrote these details. This is not a recommendation. Agree the fee in writing before you hire anyone.") : t("The advocate wrote these details. {0}This is not a recommendation. Agree the fee in writing before you hire anyone.", [lawyer.licence_checked_at ? t("We compared the licence with their bar card and bar council record on the date shown. ") : ""])}
        </p>
        <p>
          {t.rich("Something wrong here? <0>Report this listing</0> and include the lawyer's name.", [(children) => <Link href="/contact" className="font-medium text-primary underline">{children}</Link>])}
        </p>
      </div>
    </main>
  );
}
