import type { ReactNode } from "react";
import Link from "@/components/i18n/link";
import { AppPageShell } from "@/components/layout/app-page-shell";
import { EmptyState } from "@/components/ui/empty-state";
import { pkr } from "@/lib/money";
import { cn } from "@/lib/utils";
import { useT } from "#i18n";

export function Card({ title, note, action, children }: { title: string; note?: string; action?: ReactNode; children?: ReactNode }) {
  const t = useT();
  return (
    <section className="sap-card">
      <div className="sap-card-body md:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold sm:text-lg">{t(title)}</h2>
          {action}
        </div>
        {note ? <p className="text-sm text-muted-foreground">{t(note)}</p> : null}
        {children}
      </div>
    </section>
  );
}

export function ViewTabs({ base, current, views }: { base: string; current: string; views: [value: string, label: string][] }) {
  const t = useT();
  return (
    <nav aria-label={t("Sections")} className="flex gap-1 overflow-x-auto rounded-lg bg-secondary p-1 print:hidden">
      {views.map(([value, label]) => (
        <Link
          key={value}
          href={`${base}?view=${value}`}
          aria-current={current === value ? "page" : undefined}
          className={cn("flex min-h-10 flex-1 items-center justify-center whitespace-nowrap rounded-md px-3 text-sm font-medium text-muted-foreground", current === value && "bg-card font-semibold text-foreground shadow-sm")}
        >
          {t(label)}
        </Link>
      ))}
    </nav>
  );
}

export function MoneyTable({ rows, total, empty }: { rows: { key: string; label: string; note?: string | null; amount: number }[]; total?: { label: string; amount: number }; empty?: string }) {
  const t = useT();
  if (!rows.length && empty) return <p className="text-sm text-muted-foreground">{t(empty)}</p>;
  return (
    <table className="w-full text-sm">
      <tbody className="divide-y divide-border">
        {rows.map((row) => (
          <tr key={row.key}>
            <th scope="row" className="py-2.5 pe-3 text-start font-normal">{t(row.label)}{row.note ? <span className="block text-muted-foreground">{row.note}</span> : null}</th>
            <td className="whitespace-nowrap py-2.5 text-end tabular-nums"><bdi>{pkr(row.amount)}</bdi></td>
          </tr>
        ))}
      </tbody>
      {total ? (
        <tfoot>
          <tr className="border-t-2 border-border font-semibold">
            <th scope="row" className="py-2.5 pe-3 text-start">{t(total.label)}</th>
            <td className="whitespace-nowrap py-2.5 text-end tabular-nums"><bdi>{pkr(total.amount)}</bdi></td>
          </tr>
        </tfoot>
      ) : null}
    </table>
  );
}

/** Shown when a page is not for this person, or its database update has not been run yet. */
export function Closed({ reason }: { reason: "role" | "off" }) {
  return (
    <AppPageShell>
      {reason === "role" ? (
        <EmptyState title="Only the firm owner and principal partners can open this" description="Ask them if you need a figure from here." />
      ) : (
        <EmptyState title="This part is being switched on" description="It will open after the next update." />
      )}
    </AppPageShell>
  );
}
