"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import Link from "@/components/i18n/link";
import { CalendarDays, CalendarPlus, Check, FileCheck2, FileUp, Loader2, MapPin } from "lucide-react";
import { markHearingCompleted } from "@/app/[locale]/(app)/calendar/actions";
import { HearingEditDialog } from "@/components/calendar/hearing-edit-dialog";
import { MatterDocumentUploader } from "@/components/cases/matter-document-uploader";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { NativeSelect } from "@/components/ui/native-select";
import { SearchInput } from "@/components/ui/search-input";
import { StatusPill, toneForStatus } from "@/components/ui/status-pill";
import { StatBody } from "@/components/ui/stat-tile";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { hearingStatusOptions } from "@/lib/constants/hearings";
import { useToast } from "@/hooks/use-toast";
import { formatDate, formatDay, formatTime, zoneDate } from "@/lib/time";
import { cn } from "@/lib/utils";
import { useFirmPlace } from "#firm-place";
import { useT } from "#i18n";
import type { Translator } from "@/lib/i18n/translate";

type HearingRecord = {
  id: string;
  matterId: string;
  matterSerial: string;
  matterCourt: string;
  clientName: string;
  scheduledAt: string;
  /** "Interview", "Fingerprints"; null for a hearing. */
  kind?: string | null;
  status: string;
  durationMinutes: number | null;
  location: string | null;
  notes: string | null;
  hasOrder: boolean;
};

type HearingTimelineProps = {
  hearings: HearingRecord[];
  matters: Array<{ id: string; label: string }>;
  /** Hearing opened from the dashboard or a notification. */
  highlightId?: string;
};

const DAY_MS = 24 * 60 * 60 * 1000;
const statusLabel = new Map<string, string>(hearingStatusOptions.map((option) => [option.value, option.label]));

export function HearingTimeline({ hearings, matters, highlightId }: HearingTimelineProps) {
  const t = useT();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const { zone } = useFirmPlace();
  const today = zoneDate(zone);

  // A hearing stays under "Upcoming" for the whole of its day, not just until its start time.
  const isPast = (hearing: HearingRecord) => zoneDate(zone, hearing.scheduledAt) < today;
  const highlighted = hearings.find((hearing) => hearing.id === highlightId);
  const [tab, setTab] = useState(highlighted && isPast(highlighted) ? "past" : "upcoming");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return hearings.filter(
      (hearing) =>
        (status === "all" || hearing.status === status) &&
        (!needle ||
          [hearing.matterSerial, hearing.clientName, hearing.matterCourt, hearing.location, hearing.notes]
            .filter(Boolean)
            .join(" ")
            .toLowerCase()
            .includes(needle)),
    );
  }, [hearings, query, status]);

  const upcoming = filtered.filter((hearing) => !isPast(hearing));
  const past = filtered.filter(isPast).reverse();

  const weekEnd = new Date(Date.parse(today) + 7 * DAY_MS).toISOString().slice(0, 10);
  const active = hearings.filter((hearing) => hearing.status !== "cancelled");
  const counts = {
    today: active.filter((hearing) => zoneDate(zone, hearing.scheduledAt) === today).length,
    week: active.filter((hearing) => !isPast(hearing) && zoneDate(zone, hearing.scheduledAt) <= weekEnd).length,
    orders: hearings.filter((hearing) => hearing.status === "completed" && !hearing.hasOrder).length,
  };

  if (hearings.length === 0) {
    return (
      <EmptyState
        icon={<CalendarDays />}
        title={t("No hearings yet")}
        description={t("Schedule a hearing and it appears here, on the dashboard and in the client's portal.")}
      />
    );
  }

  const renderDays = (items: HearingRecord[], empty: string) =>
    items.length > 0 ? (
      <div className="space-y-5">
        {groupByDay(items, zone).map(([day, dayHearings]) => (
          <section key={day}>
            <h2 className={cn("mb-2 text-sm font-semibold", day === today ? "text-brand-text" : "text-muted-foreground")}>
              {dayHeading(day, today, t)}
            </h2>
            <div className="space-y-2.5">
              {dayHearings.map((hearing) => (
                <HearingCard
                  key={hearing.id}
                  hearing={hearing}
                  matters={matters}
                  highlighted={hearing.id === highlightId}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
    ) : (
      <EmptyState title={empty} />
    );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <div className="sap-tile p-3 sm:p-4">
          <StatBody label={t("Today")} value={counts.today} />
        </div>
        <div className="sap-tile p-3 sm:p-4">
          <StatBody label={t("Next 7 days")} value={counts.week} />
        </div>
        <div className="sap-tile p-3 sm:p-4">
          <StatBody label={t("Orders due")} value={counts.orders} />
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <SearchInput value={query} onChange={setQuery} placeholder={t("Search client, matter, court")} />
        <NativeSelect
          aria-label={t("Filter by status")}
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="sm:w-48 sm:shrink-0"
        >
          <option value="all">{t("All statuses")}</option>
          {hearingStatusOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {t(option.label)}
            </option>
          ))}
        </NativeSelect>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="grid w-full grid-cols-2 sm:w-80">
          <TabsTrigger value="upcoming">{t("Upcoming ({0})", [upcoming.length])}</TabsTrigger>
          <TabsTrigger value="past">{t("Past ({0})", [past.length])}</TabsTrigger>
        </TabsList>
        <TabsContent value="upcoming" className="mt-4">
          {renderDays(upcoming, t("No upcoming hearings to show"))}
        </TabsContent>
        <TabsContent value="past" className="mt-4">
          {renderDays(past, t("No past hearings to show"))}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function groupByDay(items: HearingRecord[], zone: string) {
  const days = new Map<string, HearingRecord[]>();
  for (const item of items) {
    const day = zoneDate(zone, item.scheduledAt);
    days.set(day, [...(days.get(day) ?? []), item]);
  }
  return [...days];
}

function dayHeading(day: string, today: string, t: Translator) {
  const label = t.date(day.slice(0, 4) === today.slice(0, 4) ? formatDay(day) : formatDate(day));
  if (day === today) return t("Today, {0}", [label]);
  if (day === new Date(Date.parse(today) + DAY_MS).toISOString().slice(0, 10)) return t("Tomorrow, {0}", [label]);
  return label;
}

function HearingCard({
  hearing,
  matters,
  highlighted,
}: {
  hearing: HearingRecord;
  matters: Array<{ id: string; label: string }>;
  highlighted: boolean;
}) {
  const t = useT();
  const { zone } = useFirmPlace();
  const ref = useRef<HTMLElement>(null);
  const { toast } = useToast();
  const [isCompleting, startTransition] = useTransition();
  const [showUpload, setShowUpload] = useState(false);
  const open = hearing.status === "scheduled" || hearing.status === "adjourned";

  useEffect(() => {
    if (highlighted) ref.current?.scrollIntoView({ block: "center" });
  }, [highlighted]);

  const complete = () =>
    startTransition(async () => {
      try {
        const result = await markHearingCompleted(hearing.id);
        if (result.success) {
          toast({ title: "Hearing marked as done", variant: "success" });
        } else {
          toast({ title: "Not updated", description: result.message ?? "Please try again.", variant: "destructive" });
        }
      } catch {
        toast({ title: "Not updated", description: "Check your connection and try again.", variant: "destructive" });
      }
    });

  return (
    <article ref={ref} className={cn("sap-tile p-4", highlighted && "border-ring ring-2 ring-ring/30")}>
      <div className="flex gap-3 sm:gap-4">
        <p className="w-[4.6rem] shrink-0 pt-px text-sm font-bold tabular-nums">{t.date(formatTime(hearing.scheduledAt, zone))}</p>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            {hearing.matterId ? (<Link href={`/cases/${hearing.matterId}`} className="min-w-0 truncate font-semibold hover:underline">
                {hearing.clientName}
              </Link>) : (<p className="min-w-0 truncate font-semibold">{hearing.clientName}</p>)}
            <StatusPill tone={toneForStatus(hearing.status)}>
              {t(statusLabel.get(hearing.status)) ?? t(hearing.status)}
            </StatusPill>
          </div>
          <p className="mt-0.5 truncate text-sm text-muted-foreground">{[t(hearing.kind), hearing.matterSerial].filter(Boolean).join(t(", "))}</p>
          <p className="mt-1 flex items-start gap-1.5 text-sm text-muted-foreground">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
            <span className="min-w-0 break-words">{hearing.location || hearing.matterCourt}</span>
          </p>
          {hearing.notes ? <p className="mt-2 line-clamp-3 whitespace-pre-line text-sm">{hearing.notes}</p> : null}
          {hearing.hasOrder ? (<p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-success">
              <FileCheck2 className="h-4 w-4" aria-hidden />
              {t("Order on file")}
            </p>) : null}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-3 sm:flex sm:flex-wrap">
        {open ? (<Button variant="secondary" size="sm" disabled={isCompleting} onClick={complete}>
            {isCompleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
            {t("Mark done")}
          </Button>) : null}
        <HearingEditDialog hearing={hearing} matters={matters} />
        {hearing.matterId ? (<Button
            variant="ghost"
            size="sm"
            aria-expanded={showUpload}
            onClick={() => setShowUpload((shown) => !shown)}
          >
            <FileUp className="h-4 w-4" />
            {t("Add order")}
          </Button>) : null}
        {open ? (<Button variant="ghost" size="sm" asChild className="sm:ms-auto">
            <a href={`/api/hearings/${hearing.id}/ics`}>
              <CalendarPlus className="h-4 w-4" />
              {t("Add to phone")}
            </a>
          </Button>) : null}
      </div>

      {showUpload ? (<div className="mt-3">
          <MatterDocumentUploader matterId={hearing.matterId} hearingId={hearing.id} />
        </div>) : null}
    </article>
  );
}
