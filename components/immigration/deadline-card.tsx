import { Check, Eye, RotateCcw, Trash2 } from "lucide-react";
import { deleteDeadline, setDeadlineDone } from "@/app/[locale]/(app)/immigration/actions";
import { DeadlineSheet } from "@/components/immigration/deadline-sheet";
import { ActionButton } from "@/components/office/action-button";
import { Card } from "@/components/office/section";
import { StatusPill, type Tone } from "@/components/ui/status-pill";
import { ruleByKey } from "@/lib/immigration/deadlines";
import { getFirmPlace } from "@/lib/server/firm-place";
import { getMember } from "@/lib/server/office";
import { formatDate, zoneDate } from "@/lib/time";
import { cn } from "@/lib/utils";
import { getT } from "#i18n";

export type Deadline = {
  id: string; matter_id: string; title: string; due_on: string; rule: string | null; counted_from: string | null; note: string | null;
  share_with_client: boolean; done_at: string | null; person: { full_name: string | null } | null;
};

export const daysUntil = (day: string, today: string) => Math.round((Date.parse(day) - Date.parse(today)) / 86_400_000);
export const howSoon = (days: number): { text: string; values?: number[]; tone: Tone } =>
  days < 0 ? { text: "Date passed", tone: "danger" }
  : days === 0 ? { text: "Today", tone: "danger" }
  : days === 1 ? { text: "Tomorrow", tone: "danger" }
  : { text: "In {0} days", values: [days], tone: days <= 7 ? "warning" : "neutral" };

/** Legal deadlines of one case. Shows nothing until the database update has been run. */
export async function DeadlineCard({ matterId }: { matterId: string }) {
  const t = await getT();
  const { db, firmId, userId } = await getMember();
  const { zone } = await getFirmPlace();
  const [deadlines, details, people] = await Promise.all([
    db.from("matter_deadlines").select("id, matter_id, title, due_on, rule, counted_from, note, share_with_client, done_at, person:profiles!matter_deadlines_assigned_to_fkey(full_name)")
      .eq("matter_id", matterId).order("done_at", { ascending: false, nullsFirst: true }).order("due_on").limit(100),
    db.from("immigration_cases").select("country").eq("matter_id", matterId).maybeSingle(),
    db.from("profiles").select("id, full_name").eq("firm_id", firmId).neq("role", "client").order("full_name"),
  ]);
  if (deadlines.error) return null;
  const rows = deadlines.data as unknown as Deadline[];
  const today = zoneDate(zone);

  return (
    <Card
      title="Deadlines"
      action={<DeadlineSheet matterId={matterId} country={details.data?.country ?? null} userId={userId} people={(people.data ?? []).map((p) => ({ value: p.id, label: p.full_name ?? "Team member" }))} />}
    >
      {rows.length ? (
        <ul className="divide-y divide-border">
          {rows.map((row) => {
            const soon = howSoon(daysUntil(row.due_on, today));
            const rule = ruleByKey(row.rule);
            return (
              <li key={row.id} className="space-y-2 py-3 first:pt-0 last:pb-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className={cn("break-words font-medium", row.done_at && "text-muted-foreground line-through")}>{t(row.title)}</p>
                    <p className="text-sm text-muted-foreground">{[t.date(formatDate(row.due_on)), row.person?.full_name].filter(Boolean).join(t(", "))}</p>
                    {rule && row.counted_from ? <p className="text-sm text-muted-foreground">{t(rule.from)}: {t.date(formatDate(row.counted_from))}</p> : null}
                    {row.note ? <p className="mt-1 whitespace-pre-line break-words text-sm">{t(row.note)}</p> : null}
                    {row.share_with_client ? <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground"><Eye className="h-4 w-4" aria-hidden />{t("The client sees this")}</p> : null}
                  </div>
                  {row.done_at ? <StatusPill tone="success">{t("Done")}</StatusPill> : <StatusPill tone={soon.tone}>{t(soon.text, soon.values)}</StatusPill>}
                </div>
                <div className="flex flex-wrap gap-2">
                  {row.done_at
                    ? <ActionButton action={setDeadlineDone.bind(null, matterId, row.id, false)} label="Undo" icon={<RotateCcw />} variant="ghost" />
                    : <ActionButton action={setDeadlineDone.bind(null, matterId, row.id, true)} label="Done" icon={<Check />} />}
                  <ActionButton action={deleteDeadline.bind(null, matterId, row.id)} label="Delete" icon={<Trash2 />} variant="ghost" confirm={{ title: "Delete this deadline?", description: "Nobody will be reminded of it any more.", button: "Delete" }} />
                </div>
              </li>
            );
          })}
        </ul>
      ) : <p className="text-sm text-muted-foreground">{t("Add the last day to appeal or to file something. The team is reminded before it.")}</p>}
    </Card>
  );
}
