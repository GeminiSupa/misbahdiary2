import Link from "@/components/i18n/link";
import { redirect } from "next/navigation";
import { ArrowLeft, IdCard } from "lucide-react";
import { ListingReviewCard, type ReviewListing } from "@/components/directory/listing-review-card";
import { AppPageHero, AppPageShell } from "@/components/layout/app-page-shell";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { supabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSuperAdmin } from "@/lib/server/access-control";
import type { ListingStatus } from "@/lib/constants/directory";
import { cn } from "@/lib/utils";
import { getT } from "#i18n";

const TABS: { status: ListingStatus; label: string }[] = [
  { status: "pending", label: "To check" },
  { status: "approved", label: "Live" },
  { status: "changes_requested", label: "Sent back" },
  { status: "suspended", label: "Suspended" },
];

export default async function AdminLawyersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const t = await getT();
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");
  if (!(await isSuperAdmin(user.id))) redirect("/dashboard");

  const requested = (await searchParams).status;
  const status = TABS.find((tab) => tab.status === requested)?.status ?? "pending";

  const all = supabaseAdminClient.from("lawyer_listings").select("*");
  // Live lawyers who sent a bar card later are waiting for a check as well.
  const { data, error } = await (
    status === "pending"
      ? all.or("status.eq.pending,and(status.eq.approved,card_path.not.is.null)")
      : all.eq("status", status)
  )
    // Longest wait first.
    .order("submitted_at", { ascending: true })
    .limit(100);
  if (error) console.error("[Could not load listings for review]", error.message);

  const listings: ReviewListing[] = (data ?? []).map(({ card_path, ...listing }) => ({
    ...listing,
    status: listing.status as ListingStatus,
    has_card: Boolean(card_path),
  }));

  return (
    <AppPageShell>
      <AppPageHero
        icon={<IdCard />}
        title={t("Lawyer listings")}
        description={t("Give the badge only after checking the licence with the bar council.")}
        actions={
          <Button asChild variant="outline">
            <Link href="/admin">
              <ArrowLeft className="h-4 w-4" />{" "}{t("Super admin")}
            </Link>
          </Button>
        }
      />
      <nav aria-label={t("Listing status")} className="flex flex-wrap gap-1">
        {TABS.map((tab) => (
          <Link
            key={tab.status}
            href={`/admin/lawyers?status=${tab.status}`}
            aria-current={tab.status === status ? "page" : undefined}
            className={cn(
              "inline-flex h-11 items-center rounded-lg px-3 text-sm font-medium sm:h-10",
              tab.status === status ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {t(tab.label)}
          </Link>
        ))}
      </nav>
      {error ? (<EmptyState
          icon={<IdCard />}
          title={t("Listings could not be loaded")}
          description={t("If this is a new installation, run supabase/migrations/20261224_lawyer_listings.sql first.")}
        />) : listings.length === 0 ? (<EmptyState icon={<IdCard />} title={t("Nothing here")} />) : (listings.map((listing) => <ListingReviewCard key={`${listing.id}-${listing.revision}`} listing={listing} />))}
    </AppPageShell>
  );
}
