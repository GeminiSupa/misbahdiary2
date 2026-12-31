import { ChevronRight, Globe2 } from "lucide-react";
import { daysUntil, howSoon } from "@/components/immigration/deadline-card";
import { NewImmigrationCase } from "@/components/immigration/new-case";
import Link from "@/components/i18n/link";
import { AppPageHero, AppPageShell } from "@/components/layout/app-page-shell";
import { Card, Closed } from "@/components/office/section";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusPill } from "@/components/ui/status-pill";
import { countryName } from "@/lib/immigration/countries";
import { getFirmPlace } from "@/lib/server/firm-place";
import { getMember } from "@/lib/server/office";
import { pageMetadata } from "@/lib/i18n/metadata";
import { formatDate, formatDateTime, zoneDate } from "@/lib/time";
import { getT } from "#i18n";

export const generateMetadata = pageMetadata({ title: "Immigration" });

type Row = {
  matter_id: string; country: string; route: string; stage: string; nationality: string | null; detained: boolean;
  matter: { serial_number: string; matter_status: string; client: { full_name: string } | null } | null;
};
const CLOSED = ["Granted", "Closed"];

export default async function ImmigrationPage() {
  const t = await getT();
  const { db, firmId } = await getMember();
  const { country, zone } = await getFirmPlace();
  // The database shows only the cases this person works on.
  const [cases, deadlines, hearings, clients] = await Promise.all([
    db.from("immigration_cases").select("matter_id, country, route, stage, nationality, detained, matter:matters(serial_number, matter_status, client:clients(full_name))").order("created_at", { ascending: false }).limit(500),
    db.from("matter_deadlines").select("id, matter_id, title, due_on").is("done_at", null).order("due_on").limit(500),
    db.from("hearings").select("*").eq("firm_id", firmId).eq("status", "scheduled").gte("scheduled_at", new Date().toISOString()).order("scheduled_at").limit(500),
    db.from("clients").select("id, full_name").eq("firm_id", firmId).order("full_name").limit(1000),
  ]);
  if (cases.error) return <Closed reason="off" />;
  const rows = (cases.data as unknown as Row[]).filter((row) => row.matter);
  const name = (row: Row) => row.matter!.client?.full_name ?? row.matter!.serial_number;
  const today = zoneDate(zone);
  const mine = new Map(rows.map((row) => [row.matter_id, row]));
  const due = (deadlines.data ?? []).filter((item) => mine.has(item.matter_id)).slice(0, 8);
  // Cases with the nearest deadline first, finished ones last.
  const next = (row: Row) => deadlines.data?.find((item) => item.matter_id === row.matter_id);
  const order = (row: Row) => `${CLOSED.includes(row.stage) ? 1 : 0}${next(row)?.due_on ?? "9999"}`;
  const sorted = [...rows].sort((a, b) => order(a).localeCompare(order(b)));

  return (
    <AppPageShell>
      <AppPageHero
        icon={<Globe2 />}
        title={t("Immigration")}
        description={t("Asylum and immigration cases, with the next deadline and appointment of each.")}
        actions={<NewImmigrationCase start={{ country }} clients={(clients.data ?? []).map((c) => ({ value: c.id, label: c.full_name }))} />}
      />
      {rows.length === 0 ? (
        <EmptyState icon={<Globe2 />} title={t("No immigration cases yet")} description={t("Open one to track its stage, legal deadlines, papers, interpreter and family.")} />
      ) : (
        <>
          <Card title="Next deadlines">
            {due.length ? (
              <ul className="divide-y divide-border">
                {due.map((item) => {
                  const soon = howSoon(daysUntil(item.due_on, today));
                  return (
                    <li key={item.id}>
                      <Link href={`/cases/${item.matter_id}`} className="flex min-h-12 items-center justify-between gap-3 py-2.5 hover:underline">
                        <span className="min-w-0"><span className="block break-words font-medium">{t(item.title)}</span><span className="block text-sm text-muted-foreground">{name(mine.get(item.matter_id)!)}{t(", ")}{t.date(formatDate(item.due_on))}</span></span>
                        <StatusPill tone={soon.tone}>{t(soon.text, soon.values)}</StatusPill>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : <p className="text-sm text-muted-foreground">{t("No open deadline. Add them on the page of each case.")}</p>}
          </Card>
          <ul className="grid gap-3 lg:grid-cols-2">
            {sorted.map((row) => {
              const deadline = next(row);
              const hearing = hearings.data?.find((item) => item.matter_id === row.matter_id);
              return (
                <li key={row.matter_id}>
                  <Link href={`/cases/${row.matter_id}`} className="sap-tile flex h-full items-center gap-3 p-4">
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <p className="break-words font-semibold">{name(row)}</p>
                      <p className="text-sm text-muted-foreground">{[row.matter!.serial_number, t(row.route), t(countryName(row.country)), row.nationality].filter(Boolean).join(t(", "))}</p>
                      <p className="flex flex-wrap gap-2"><StatusPill tone={row.stage === "Granted" ? "success" : row.stage === "Refused" ? "danger" : "info"}>{t(row.stage)}</StatusPill>{row.detained ? <StatusPill tone="danger">{t("In detention")}</StatusPill> : null}</p>
                      {deadline ? <p className="text-sm">{t("Deadline")}: {t.date(formatDate(deadline.due_on))}</p> : null}
                      {hearing ? <p className="text-sm">{t(hearing.kind ?? "Hearing")}: {t.date(formatDateTime(hearing.scheduled_at, zone))}</p> : null}
                    </div>
                    <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden />
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </AppPageShell>
  );
}
