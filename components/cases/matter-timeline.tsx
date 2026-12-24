import { NewTimelineEntrySheet } from "@/components/cases/new-timeline-entry-sheet";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDate } from "@/lib/time";
import { useT } from "#i18n";

export type MatterTimelineEntry = {
  id: string;
  date: string;
  details: string;
  stage?: string | null;
  courtName?: string | null;
  hearingDate?: string | null;
  updatedByName?: string | null;
};

export function MatterTimeline({ entries, matterId }: { entries: MatterTimelineEntry[]; matterId: string }) {
  const t = useT();
  return (
    <section className="sap-card">
      <div className="sap-card-body md:p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold sm:text-lg">{t("Case history")}</h2>
          <NewTimelineEntrySheet matterId={matterId} />
        </div>
        {entries.length === 0 ? (<EmptyState title={t("No updates yet")} description={t("Record filings, orders and what happened at each hearing.")} />) : (<ol className="space-y-5">
            {entries.map((entry) => (
              <li key={entry.id} className="relative border-s-2 border-border ps-4">
                <span className="absolute -start-[7px] top-1 h-3 w-3 rounded-full border-2 border-card bg-brand" aria-hidden />
                <p className="text-sm font-medium text-muted-foreground">{t.date(formatDate(entry.date))}</p>
                <h3 className="font-semibold">{t(entry.stage) || t("Update")}</h3>
                <p className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed">{t(entry.details)}</p>
                {entry.hearingDate ? (<p className="mt-2 text-sm font-medium text-brand-text">{t("Next hearing {0}", [t.date(formatDate(entry.hearingDate))])}</p>) : null}
                {entry.courtName || entry.updatedByName ? (<p className="mt-1 text-xs text-muted-foreground">
                    {[t(entry.courtName), entry.updatedByName ? t("Added by {0}", [entry.updatedByName]) : null]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>) : null}
              </li>
            ))}
          </ol>)}
      </div>
    </section>
  );
}
