"use client";

import { useId, useState, useTransition } from "react";
import Link from "@/components/i18n/link";
import { useRouter } from "next/navigation";
import { getCardUrl, reviewListing, type ReviewInput } from "@/app/[locale]/(app)/admin/lawyers/actions";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import type { ListingStatus } from "@/lib/constants/directory";
import { PAKISTAN, countryName, regionOf } from "@/lib/immigration/countries";
import { registerFor } from "@/lib/immigration/licences";
import type { AbroadColumns } from "@/lib/server/lawyer-listings";
import { formatDate, formatDateTime } from "@/lib/time";
import { useT } from "#i18n";

export type ReviewListing = {
  id: string;
  slug: string;
  status: ListingStatus;
  revision: number;
  full_name: string;
  enrolled_as: string;
  bar_council: string;
  licence_number: string;
  enrolment_year: number;
  city: string;
  other_cities: string[];
  area: string | null;
  courts: string[];
  practice_areas: string[];
  languages: string[];
  qualifications: string | null;
  public_office: string | null;
  phone: string;
  review_note: string | null;
  licence_checked_at: string | null;
  submitted_at: string;
  has_card: boolean;
} & Partial<AbroadColumns>;

export function ListingReviewCard({ listing }: { listing: ReviewListing }) {
  const t = useT();
  const router = useRouter();
  const { toast } = useToast();
  const noteId = useId();
  const [pending, startTransition] = useTransition();
  const [note, setNote] = useState("");
  const [licenceConfirmed, setLicenceConfirmed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const decide = (decision: ReviewInput["decision"]) =>
    startTransition(async () => {
      setError(null);
      const result = await reviewListing({ id: listing.id, revision: listing.revision, decision, note, licenceConfirmed });
      if (!result.success) {
        setError(result.message ?? "Something went wrong.");
        return;
      }
      toast({ title: "Decision saved", variant: "success" });
      router.refresh();
    });

  const openCard = () => {
    // Opened before the wait, or the browser blocks it as a pop-up.
    const tab = window.open("", "_blank");
    startTransition(async () => {
      const { url, message } = await getCardUrl(listing.id);
      if (url && tab) {
        tab.opener = null;
        tab.location.href = url;
      } else {
        tab?.close();
        setError(message ?? "Allow pop-ups to open the bar card.");
      }
    });
  };

  const live = listing.status === "approved";
  const canGiveBadge = (listing.status === "pending" && (listing.has_card || Boolean(listing.licence_checked_at))) || (live && listing.has_card);

  const abroad = listing.country && listing.country !== PAKISTAN.code ? listing.country : null;
  const words = (list: string[] | undefined) => list?.map((entry) => t(entry)).join(t("; ")) || null;
  const facts: [string, string | null][] = [
    ["Country", abroad ? [listing.licence_region, t(countryName(abroad))].filter(Boolean).join(t(", ")) : null],
    ["Organisation", listing.organisation ?? null],
    ["Supervised by", listing.supervised_by ?? null],
    ["Licence ends on", listing.licence_expires_on ? t.date(formatDate(listing.licence_expires_on)) : null],
    ["Kinds of case", words(listing.services)],
    ["How clients can pay", words(listing.fee_options)],
    [abroad ? "Licensed by" : "Bar council", t(listing.bar_council)],
    ["Licence number", listing.licence_number],
    ["Enrolled as", `${t(listing.enrolled_as)}${t(", ")}${listing.enrolment_year}`],
    ["Place", [t(listing.area), t(listing.city)].filter(Boolean).join(t(", "))],
    ["Also practises in", listing.other_cities.map((entry) => t(entry)).join(t(", "))],
    ["Phone", listing.phone],
    ["Courts", listing.courts.map((entry) => t(entry)).join(t("; "))],
    ["Practice areas", listing.practice_areas.map((entry) => t(entry)).join(t("; "))],
    ["Languages", listing.languages.map((entry) => t(entry)).join(t(", "))],
    ["Qualifications", listing.qualifications],
    ["Public office", listing.public_office],
    ["Licence last checked", listing.licence_checked_at ? t.date(formatDate(listing.licence_checked_at)) : t("Never")],
    ["Last note", listing.review_note],
  ];

  return (
    <article className="space-y-4 rounded-xl border border-border bg-card p-4 sm:p-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">{listing.full_name}</h2>
          <p className="text-sm text-muted-foreground">{t("Sent {0}", [t.date(formatDateTime(listing.submitted_at))])}</p>
        </div>
        {listing.has_card ? (<Button type="button" variant="outline" disabled={pending} onClick={openCard}>
            {t("Open bar card")}
          </Button>) : null}
        {live ? (<Button asChild variant="outline">
            <Link href={`/lawyers/${listing.slug}`} target="_blank">{t("View listing")}</Link>
          </Button>) : null}
      </header>

      <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
        {facts.map(([label, value]) =>
          value ? (
            <div key={label} className="min-w-0">
              <dt className="text-muted-foreground">{t(label)}</dt>
              <dd className="break-words font-medium">{value}</dd>
            </div>
          ) : null,
        )}
      </dl>

      {abroad ? (<Button asChild variant="outline" size="sm">
          <a href={registerFor(regionOf(abroad), listing.bar_council)} target="_blank" rel="noopener noreferrer">{t("Open the official register")}</a>
        </Button>) : null}

      <div className="space-y-1.5">
        <Label htmlFor={noteId}>{t("Note to the lawyer")}</Label>
        <Textarea id={noteId} value={note} maxLength={500} onChange={(event) => setNote(event.target.value)} />
      </div>
      {listing.status === "pending" && !canGiveBadge ? (<p className="text-sm text-muted-foreground">{t("No bar card was sent, so this listing cannot get a badge yet.")}</p>) : null}
      {canGiveBadge ? (<label className="flex cursor-pointer items-start gap-3 text-sm">
          <input
            type="checkbox"
            className="mt-0.5 h-5 w-5 shrink-0 accent-primary"
            checked={licenceConfirmed}
            onChange={(event) => setLicenceConfirmed(event.target.checked)}
          />
          {abroad
            ? t("The details match the proof of licence, the official register shows it is active, and the text states facts only.")
            : t("The details match the bar card, the bar council confirms the licence is active, and the text states facts only.")}
        </label>) : null}
      {error ? <p role="alert" className="text-sm text-destructive">{t.msg(error)}</p> : null}

      <div className="flex flex-col gap-2 sm:flex-row">
        {canGiveBadge ? (<Button type="button" disabled={pending || !licenceConfirmed} onClick={() => decide("approve")}>
            {live ? t("Give badge") : t("Publish with badge")}
          </Button>) : null}
        {listing.status === "pending" || (live && (listing.has_card || listing.licence_checked_at)) ? (<Button type="button" variant="outline" disabled={pending} onClick={() => decide("publish_unchecked")}>
            {!live ? t("Publish without badge") : listing.licence_checked_at ? t("Remove badge") : t("Refuse badge")}
          </Button>) : null}
        {listing.status === "pending" ? (<Button type="button" variant="outline" disabled={pending} onClick={() => decide("request_changes")}>
            {t("Ask for changes")}
          </Button>) : null}
        {listing.status === "suspended" ? (<Button type="button" variant="outline" disabled={pending} onClick={() => decide("lift_suspension")}>
            {t("Lift suspension")}
          </Button>) : (<Button type="button" variant="ghost" className="text-destructive" disabled={pending} onClick={() => decide("suspend")}>
            {t("Suspend")}
          </Button>)}
      </div>
    </article>
  );
}
