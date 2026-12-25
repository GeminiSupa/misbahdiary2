import type { ReactNode } from "react";
import { DatabaseZap } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { StatBody } from "@/components/ui/stat-tile";
import { StatusPill } from "@/components/ui/status-pill";
import type { LogEntry } from "@/lib/server/platform";
import { formatDateTime } from "@/lib/time";
import { useT } from "#i18n";

/** Shown until the plans migration has been run. */
export function NeedsUpdate() {
  return (
    <EmptyState
      icon={<DatabaseZap />}
      title="One database update is needed"
      description="Open the Supabase SQL editor and run the file supabase/migrations/20261228_plans_and_limits.sql once. Then reload this page."
    />
  );
}

export type Tile = { label: string; value: ReactNode; hint?: string; tone?: "danger" };

export function Tiles({ items }: { items: Tile[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map((item) => <div key={item.label} className="sap-tile p-3.5 sm:p-4"><StatBody {...item} /></div>)}
    </div>
  );
}

export function Facts({ rows }: { rows: [label: string, value: ReactNode][] }) {
  const t = useT();
  return (
    <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
      {rows.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-sm text-muted-foreground">{t(label)}</dt>
          <dd className="break-words font-medium">{value || "–"}</dd>
        </div>
      ))}
    </dl>
  );
}

export function FirmPills({ firm }: { firm: { plan_name: string; paused: boolean; payment_due: boolean; full: boolean; quiet: boolean } }) {
  const t = useT();
  return (
    <>
      <StatusPill tone="brand">{t(firm.plan_name)}</StatusPill>
      {firm.paused ? <StatusPill tone="danger">{t("Paused")}</StatusPill> : null}
      {firm.payment_due ? <StatusPill tone="warning">{t("Payment due")}</StatusPill> : null}
      {firm.full ? <StatusPill tone="warning">{t("At its limit")}</StatusPill> : null}
      {firm.quiet ? <StatusPill>{t("Not active")}</StatusPill> : null}
    </>
  );
}

/** `withDetails` only for the super admin's own log: a firm's details can name its clients. */
export function LogList({ entries, withDetails = false }: { entries: LogEntry[]; withDetails?: boolean }) {
  const t = useT();
  if (!entries.length) return <p className="text-sm text-muted-foreground">{t("Nothing yet.")}</p>;
  return (
    <ul className="divide-y divide-border">
      {entries.map((entry) => {
        const text = entry.action.replace(/^admin_/, "").replace(/_/g, " ");
        const details = withDetails ? Object.values(entry.details ?? {}).filter((v) => typeof v === "string" || typeof v === "number").join(" · ") : "";
        return (
          <li key={entry.id} className="flex flex-col gap-0.5 py-3 first:pt-0 last:pb-0 sm:flex-row sm:justify-between sm:gap-4">
            <div className="min-w-0">
              <p className="font-medium">{t(text.charAt(0).toUpperCase() + text.slice(1))}</p>
              {details ? <p className="break-words text-sm text-muted-foreground">{details}</p> : null}
            </div>
            <p className="shrink-0 text-sm text-muted-foreground sm:text-end">
              {entry.user?.full_name || t("Unknown user")} · {t.date(formatDateTime(entry.created_at))}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
