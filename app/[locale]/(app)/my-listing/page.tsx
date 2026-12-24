import { redirect } from "next/navigation";
import { IdCard } from "lucide-react";
import { AppPageHero, AppPageShell } from "@/components/layout/app-page-shell";
import { ListingForm, type ExistingListing } from "@/components/directory/listing-form";
import { EmptyState } from "@/components/ui/empty-state";
import { supabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { canBeListed } from "@/lib/server/lawyer-listings";
import { getSiteUrl } from "@/lib/seo";
import type { ListingStatus } from "@/lib/constants/directory";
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

  const hero = (
    <AppPageHero
      icon={<IdCard />}
      title={t("Public listing")}
      description={t("Let people find you by city, court and practice area. Free. Add your bar card to get the licence badge.")}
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

  const { data: row, error } = await supabaseAdminClient
    .from("lawyer_listings")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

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
