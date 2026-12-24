import { Metadata } from "next";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NewHearingSheet } from "@/components/calendar/new-hearing-sheet";
import { HearingTimeline } from "@/components/calendar/hearing-timeline";
import { Calendar as CalendarIcon } from "lucide-react";
import { AppPageHero, AppPageShell } from "@/components/layout/app-page-shell";
import { getT } from "#i18n";
import { pageMetadata } from "@/lib/i18n/metadata";

export const generateMetadata = pageMetadata({
  title: "Calendar",
});

type CalendarPageProps = { searchParams: Promise<{ hearing?: string }> };

export default async function CalendarPage({ searchParams }: CalendarPageProps) {
  const t = await getT();
  const { hearing: highlightId } = await searchParams;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/sign-in");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("firm_id")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.firm_id) {
    redirect("/onboarding");
  }

  const { data: hearings } = await supabase
    .from("hearings")
    .select(
      `
        id,
        scheduled_at,
        duration_minutes,
        location,
        status,
        notes,
        matter:matters (
          id,
          serial_number,
          case_number,
          court_name,
          client:clients ( full_name )
        )
      `,
    )
    .eq("firm_id", profile.firm_id)
    .order("scheduled_at", { ascending: true });

  // Orders uploaded against a hearing are documents tagged with that hearing's id.
  const { data: orders } = await supabase
    .from("documents")
    .select("metadata")
    .eq("firm_id", profile.firm_id)
    .contains("metadata", { kind: "hearing_order" });
  const hearingsWithOrder = new Set(
    orders?.map((order) => (order.metadata as { hearingId?: string } | null)?.hearingId),
  );

  const { data: matters } = await supabase
    .from("matters")
    .select("id, serial_number, case_number, court_name, client:clients ( full_name )")
    .eq("firm_id", profile.firm_id)
    .order("created_at", { ascending: false });

  const matterOptions =
    matters?.map((matter) => ({
      id: matter.id,
      label: `${matter.serial_number ?? matter.case_number ?? "Matter"} — ${matter.client?.full_name ?? matter.court_name ?? "Client pending"}`,
    })) ?? [];

  const timelineHearings =
    hearings?.map((hearing) => ({
      id: hearing.id,
      matterId: hearing.matter?.id ?? "",
      matterSerial: hearing.matter?.serial_number ?? hearing.matter?.case_number ?? "—",
      matterCourt: hearing.matter?.court_name ?? "Court pending",
      clientName: hearing.matter?.client?.full_name ?? "Client pending",
      scheduledAt: hearing.scheduled_at,
      status: hearing.status,
      durationMinutes: hearing.duration_minutes,
      location: hearing.location,
      notes: hearing.notes,
      hasOrder: hearingsWithOrder.has(hearing.id),
    })) ?? [];

  return (
    <AppPageShell>
      <AppPageHero
        icon={<CalendarIcon className="h-5 w-5" />}
        title={t("Hearings")}
        actions={<NewHearingSheet matters={matterOptions} />}
      />
      <HearingTimeline
        key={highlightId}
        hearings={timelineHearings}
        matters={matterOptions}
        highlightId={highlightId}
      />
    </AppPageShell>
  );
}
