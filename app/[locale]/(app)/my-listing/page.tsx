import { redirect } from "next/navigation";
import { IdCard } from "lucide-react";
import { AppPageHero, AppPageShell } from "@/components/layout/app-page-shell";
import { AbroadListingForm } from "@/components/directory/abroad-listing-form";
import { ListingForm } from "@/components/directory/listing-form";
import type { ExistingListing } from "@/components/directory/listing-shell";
import { EmptyState } from "@/components/ui/empty-state";
import { supabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { canBeListed, type AbroadColumns } from "@/lib/server/lawyer-listings";
import { getSiteUrl } from "@/lib/seo";
import { getPlaceOfFirm } from "@/lib/server/firm-place";
import type { ListingStatus } from "@/lib/constants/directory";
import { PAKISTAN, regionOf } from "@/lib/immigration/countries";
import { COURTS_ABROAD } from "@/lib/immigration/licences";
import { getT } from "#i18n";
import { pageMetadata } from "@/lib/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Public Listing" });

export default async function MyListingPage() {
  const t = await getT();
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, phone, firm_id, role")
    .eq("id", user.id)
    .maybeSingle();

  const { country } = await getPlaceOfFirm(profile?.firm_id ?? "00000000-0000-0000-0000-000000000000");
  const abroad = country !== PAKISTAN.code;
  const hero = (
    <AppPageHero
      icon={<IdCard />}
      title={t("Public listing")}
      description={abroad
        ? t("People looking for an immigration or asylum lawyer can find you here. Free. Send proof of your licence to get the badge.")
        : t("Let people find you by city, court and practice area. Free. Add your bar card to get the licence badge.")}
    />
  );

  if (!canBeListed(profile)) {
    return (
      <AppPageShell>
        {hero}
        <EmptyState icon={<IdCard />} title={t("Listings are for advocates")} description={t("Your role in this firm cannot have a public listing.")} />
      </AppPageShell>
    );
  }

  const { data: found, error } = await supabaseAdminClient
    .from("lawyer_listings")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();
  // The columns for lawyers abroad are newer than the generated types.
  const row = found as (typeof found & Partial<AbroadColumns>) | null;

  if (error) {
    console.error("[Could not load own listing]", error.message);
    return (
      <AppPageShell>
        {hero}
        <EmptyState icon={<IdCard />} title={t("Listings are not available right now")} description={t("Please try again later.")} />
      </AppPageShell>
    );
  }

  const existing: ExistingListing | null = row
    ? {
        url: `${getSiteUrl()}/lawyers/${row.slug}`,
        status: row.status as ListingStatus,
        reviewNote: row.review_note,
        licenceChecked: Boolean(row.licence_checked_at),
        hasCard: Boolean(row.card_path),
      }
    : null;

  if (abroad) {
    // Details of a licence in another country are of no use here.
    const own = row?.country === country ? row : null;
    const region = regionOf(country);
    return (
      <AppPageShell>
        {hero}
        <AbroadListingForm
          key={row?.revision ?? 0}
          country={country}
          existing={existing}
          initial={{
            fullName: row?.full_name ?? profile?.full_name ?? "",
            enrolledAs: own?.enrolled_as ?? "",
            barCouncil: own?.bar_council ?? "",
            licenceRegion: own?.licence_region ?? "",
            licenceNumber: own?.licence_number ?? "",
            enrolmentYear: own ? String(own.enrolment_year) : "",
            licenceExpiresOn: own?.licence_expires_on ?? "",
            organisation: own?.organisation ?? "",
            supervisedBy: own?.supervised_by ?? "",
            city: own?.city ?? "",
            wholeCountry: own?.whole_country ?? region === "us",
            services: own?.services ?? [],
            courts: own?.courts.filter((court) => COURTS_ABROAD[region].includes(court)) ?? [],
            languages: own?.languages ?? ["English"],
            interpreter: own?.interpreter ?? false,
            feeOptions: own?.fee_options ?? [],
            meetingOptions: own?.meeting_options ?? [],
            takesDetained: own?.takes_detained ?? false,
            acceptingCases: own?.accepting_cases ?? true,
            qualifications: row?.qualifications ?? "",
            phone: own?.phone ?? "",
            phoneOnWhatsapp: own?.phone_on_whatsapp ?? false,
            consent: false,
          }}
        />
      </AppPageShell>
    );
  }

  return (
    <AppPageShell>
      {hero}
      <ListingForm
        // A new revision means fresh values from the server.
        key={row?.revision ?? 0}
        existing={existing}
        initial={{
          fullName: row?.full_name ?? profile?.full_name ?? "",
          enrolledAs: row?.enrolled_as ?? "",
          barCouncil: row?.bar_council ?? "",
          licenceNumber: row?.licence_number ?? "",
          enrolmentYear: row ? String(row.enrolment_year) : "",
          city: row?.city ?? "",
          otherCities: row?.other_cities ?? [],
          area: row?.area ?? "",
          courts: row?.courts ?? [],
          practiceAreas: row?.practice_areas ?? [],
          languages: row?.languages ?? ["Urdu"],
          qualifications: row?.qualifications ?? "",
          publicOffice: row?.public_office ?? "",
          phone: row?.phone ?? profile?.phone ?? "",
          phoneOnWhatsapp: row?.phone_on_whatsapp ?? false,
          consent: false,
        }}
      />
    </AppPageShell>
  );
}
