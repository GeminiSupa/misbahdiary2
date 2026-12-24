import Link from "@/components/i18n/link";
import { ChevronRight, MapPin } from "lucide-react";
import { StatusPill, toneForStatus } from "@/components/ui/status-pill";
import type { CaseItem } from "@/components/cases/types";
import { matterStatusOptions } from "@/lib/constants/cases";
import { formatDate } from "@/lib/time";
import { useT } from "#i18n";

const statusLabel = new Map<string, string>(matterStatusOptions.map((option) => [option.value, option.label]));

export function CaseBoard({ cases }: { cases: CaseItem[] }) {
  const t = useT();
  return (
    <ul className="sap-card divide-y divide-border">
      {cases.map((matter) => {
        // "Islamabad High Court" already says where it is.
        const place = [matter.courtName, matter.courtName?.includes(matter.district ?? "") ? null : matter.district]
          .filter(Boolean)
          .join(", ");
        return (
          <li key={matter.id}>
            <Link
              href={`/cases/${matter.id}`}
              className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:outline-none active:bg-muted"
            >
              <div className="min-w-0 flex-1 lg:grid lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1.4fr)_7rem_8rem] lg:items-center lg:gap-4">
                <div className="flex items-start justify-between gap-2 lg:block">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{matter.clientName ?? t("No client")}</p>
                    <p className="mt-0.5 truncate text-sm text-muted-foreground">
                      {matter.serialNumber}
                      {matter.caseNumber ? ` · ${matter.caseNumber}` : ""}
                    </p>
                  </div>
                  <StatusPill tone={toneForStatus(matter.status)} className="lg:hidden">
                    {t(statusLabel.get(matter.status)) ?? t(matter.status)}
                  </StatusPill>
                </div>
                <p className="mt-1.5 flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground lg:mt-0">
                  <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
                  <span className="truncate">{place || t("Court not set")}</span>
                </p>
                <p className="hidden text-sm capitalize text-muted-foreground lg:block">
                  {matter.filingDate ? t.date(formatDate(matter.filingDate)) : t(matter.caseType) ?? t(matter.matterType)}
                </p>
                <StatusPill tone={toneForStatus(matter.status)} className="hidden justify-self-end lg:inline-flex">
                  {t(statusLabel.get(matter.status)) ?? t(matter.status)}
                </StatusPill>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
