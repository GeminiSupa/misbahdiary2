"use client";

import { StatBody, statTileClass } from "@/components/ui/stat-tile";
import { useT } from "#i18n";

export type BillingStat = {
  label: string;
  value: string;
  hint: string;
  tone?: "danger";
  /** Invoice tab opened when the tile is tapped. */
  tab: string;
};

export function BillingStatsCards({ stats }: { stats: BillingStat[] }) {
  const t = useT();
  const openTab = (tab: string) => {
    window.dispatchEvent(new CustomEvent("setInvoiceTab", { detail: tab }));
    document.getElementById("invoice-board")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
      {stats.map((stat) => (
        <button key={stat.label} type="button" onClick={() => openTab(stat.tab)} className={statTileClass}>
          <StatBody label={t(stat.label)} value={stat.value} hint={t(stat.hint)} tone={stat.tone} />
        </button>
      ))}
    </div>
  );
}
