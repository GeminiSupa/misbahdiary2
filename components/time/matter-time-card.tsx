import { Elapsed } from "@/components/time/elapsed";
import { TimeEntrySheet } from "@/components/time/time-entry-sheet";
import { StartTimerButton, StopTimerButton, type RunningTimer } from "@/components/time/timer-buttons";
import { StatusPill } from "@/components/ui/status-pill";
import { formatDate, pakistanDate } from "@/lib/time";
import { FORGOTTEN_TIMER_MINUTES, formatMinutes } from "@/lib/validation/time-entry";

export type MatterTimeEntry = {
  id: string;
  started_at: string;
  duration_minutes: number | null;
  description: string | null;
  billable: boolean;
  billing_rate: number | null;
  amount: number | null;
  invoice_id: string | null;
  workerName: string | null;
  canEdit: boolean;
};

const pkr = (amount: number) => `PKR ${amount.toLocaleString("en-PK")}`;

export function MatterTimeCard({
  matterId,
  running,
  entries,
  defaultRate,
}: {
  matterId: string;
  /** The reader's own timer, on this case or another one. */
  running: RunningTimer | null;
  entries: MatterTimeEntry[];
  defaultRate: number | null;
}) {
  const today = pakistanDate();
  const minutes = entries.reduce((sum, entry) => sum + (entry.duration_minutes ?? 0), 0);
  const unbilled = entries.reduce((sum, entry) => sum + (entry.invoice_id ? 0 : Number(entry.amount ?? 0)), 0);
  const runningHere = running?.matterId === matterId ? running : null;

  return (
    <section id="time" className="sap-card scroll-mt-20">
      <div className="sap-card-body md:p-5">
        <h2 className="text-base font-semibold sm:text-lg">Time</h2>
        {entries.length > 0 ? (
          <p className="text-sm text-muted-foreground">
            {[
              `${formatMinutes(minutes)} worked.`,
              unbilled > 0 ? `${pkr(unbilled)} not billed yet.` : null,
              entries.some((entry) => entry.billable && entry.amount === null) ? "Add a rate to the time marked below to bill it." : null,
            ]
              .filter(Boolean)
              .join(" ")}
          </p>
        ) : !runningHere ? (
          <p className="text-sm text-muted-foreground">Time your work on this case, then add it to an invoice.</p>
        ) : null}

        {runningHere ? (
          <div className="flex items-center justify-between gap-3 rounded-lg bg-brand-soft px-3.5 py-3">
            <p className="text-2xl font-bold text-brand-text">
              <span className="sr-only">Timer running: </span>
              <Elapsed since={runningHere.startedAt} />
            </p>
            <StopTimerButton id={runningHere.id} />
          </div>
        ) : null}
        <div className="flex flex-wrap gap-2">
          {!runningHere ? <StartTimerButton matterId={matterId} disabled={Boolean(running)} /> : null}
          <TimeEntrySheet matterId={matterId} today={today} defaultRate={defaultRate} />
        </div>
        {running && !runningHere ? (
          <p className="text-sm text-muted-foreground">Your timer is running on another case. Stop it to start one here.</p>
        ) : null}

        {entries.length > 0 ? (
          <ul className="divide-y divide-border border-t border-border">
            {entries.map((entry) => (
              <li key={entry.id} className="flex items-start gap-2 py-3 last:pb-0">
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-semibold">
                    {formatMinutes(entry.duration_minutes ?? 0)}
                    {entry.invoice_id ? <StatusPill tone="success">On an invoice</StatusPill> : null}
                    {!entry.billable ? <StatusPill tone="neutral">Not charged</StatusPill> : null}
                    {entry.billable && entry.amount === null ? (
                      <StatusPill tone="warning">
                        {(entry.duration_minutes ?? 0) > FORGOTTEN_TIMER_MINUTES ? "Check the time" : "No rate"}
                      </StatusPill>
                    ) : null}
                  </p>
                  <p className="break-words text-sm">{entry.description ?? "No description"}</p>
                  <p className="text-sm text-muted-foreground">
                    {[formatDate(entry.started_at), entry.workerName, entry.amount !== null ? pkr(Number(entry.amount)) : null]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                {entry.canEdit && !entry.invoice_id ? (
                  <TimeEntrySheet
                    matterId={matterId}
                    today={today}
                    defaultRate={defaultRate}
                    entry={{
                      id: entry.id,
                      date: pakistanDate(entry.started_at),
                      minutes: entry.duration_minutes ?? 0,
                      description: entry.description ?? "",
                      billable: entry.billable,
                      rate: entry.billing_rate === null ? null : Number(entry.billing_rate),
                    }}
                  />
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
