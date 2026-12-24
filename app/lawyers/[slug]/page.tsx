import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, ChevronLeft, Mail, MessageCircle, Phone } from "lucide-react";
import { EnquiryForm } from "@/components/directory/enquiry-form";
import { JsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/ui/button";
import { getPublicListing } from "@/lib/server/lawyer-listings";
import { breadcrumbs, getSiteUrl } from "@/lib/seo";
import { formatDate } from "@/lib/time";

/** Typed into WhatsApp for the client, who completes it. Asks for no private details. */
const FIRST_MESSAGE =
  "Assalam o alaikum. I found your listing on Lawyer Diary.\nMy name:\nI am in (city, country):\nThe matter is about:\nCity in Pakistan:\nPlease tell me your consultation fee and a good time to talk.";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lawyer = await getPublicListing((await params).slug);
  if (!lawyer) return { title: "Listing not found", robots: { index: false } };
  return {
    title: `${lawyer.full_name}, ${lawyer.enrolled_as} in ${lawyer.city}`,
    description: `${lawyer.full_name}, ${lawyer.enrolled_as}, ${lawyer.bar_council}. Practice areas: ${lawyer.practice_areas.join(", ")}.`,
    alternates: { canonical: `/lawyers/${lawyer.slug}` },
  };
}

export default async function LawyerPage({ params }: Props) {
  const lawyer = await getPublicListing((await params).slug);
  if (!lawyer) notFound();

  const facts: [string, string | null][] = [
    ["Enrolled", `${lawyer.enrolment_year}, ${lawyer.bar_council}`],
    ["Qualifications", lawyer.qualifications],
    ["Public office", lawyer.public_office],
    ["Also practises in", lawyer.other_cities.join(", ")],
    ["Practice areas", lawyer.practice_areas.join(", ")],
    ["Courts", lawyer.courts.join("; ")],
    ["Languages", lawyer.languages.join(", ")],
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
                knowsAbout: lawyer.practice_areas,
                knowsLanguage: lawyer.languages,
                address: { "@type": "PostalAddress", addressLocality: lawyer.city, addressCountry: "PK" },
              },
            },
            breadcrumbs(["Find a lawyer", "/lawyers"], [lawyer.full_name, `/lawyers/${lawyer.slug}`]),
          ],
        }}
      />
      <Link href="/lawyers" className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-primary hover:underline">
        <ChevronLeft className="h-4 w-4" aria-hidden /> All lawyers
      </Link>

      <div className="mt-2 rounded-xl border border-border bg-card p-5 sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{lawyer.full_name}</h1>
        <p className="mt-1 text-muted-foreground">
          {lawyer.enrolled_as}, {[lawyer.area, lawyer.city].filter(Boolean).join(", ")}
        </p>
        {lawyer.licence_checked_at ? (
          <p className="mt-3 flex items-center gap-1.5 text-sm font-medium text-success">
            <BadgeCheck className="h-4 w-4 shrink-0" aria-hidden /> Licence checked {formatDate(lawyer.licence_checked_at)}
          </p>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">
            We have not checked this licence. Confirm it with the {lawyer.bar_council} before you pay or share documents.
          </p>
        )}

        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <Button asChild>
            <a href={`tel:${lawyer.phone}`}>
              <Phone className="h-4 w-4" /> Call {lawyer.phone}
            </a>
          </Button>
          {lawyer.phone_on_whatsapp ? (
            <Button asChild variant="outline">
              <a href={`https://wa.me/${lawyer.phone.slice(1)}?text=${encodeURIComponent(FIRST_MESSAGE)}`} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="h-4 w-4" /> WhatsApp
              </a>
            </Button>
          ) : null}
          <Button asChild variant="outline">
            <a href="#message">
              <Mail className="h-4 w-4" /> Send a message
            </a>
          </Button>
        </div>

        <p className="mt-4 text-sm text-muted-foreground">
          Calling from abroad? The number above works from any country. Pakistan time is UTC+5 all year.{" "}
          <Link href="/overseas" className="font-medium text-primary underline">Advice for clients abroad</Link>
        </p>

        <dl className="mt-8 divide-y divide-border border-y border-border">
          {facts.map(([label, value]) =>
            value ? (
              <div key={label} className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr]">
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="min-w-0 break-words">{value}</dd>
              </div>
            ) : null,
          )}
        </dl>
      </div>

      <EnquiryForm slug={lawyer.slug} lawyerName={lawyer.full_name} />

      <div className="mt-6 space-y-3 text-sm text-muted-foreground">
        <p>
          The advocate wrote these details.{" "}
          {lawyer.licence_checked_at
            ? "We compared the licence with their bar card and bar council record on the date shown. "
            : ""}
          This is not a recommendation. Agree the fee in writing before you hire anyone.
        </p>
        <p>
          Something wrong here?{" "}
          <Link href="/contact" className="font-medium text-primary underline">Report this listing</Link> and include the
          lawyer&apos;s name.
        </p>
      </div>
    </main>
  );
}
