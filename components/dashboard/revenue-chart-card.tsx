"use client";

import dynamic from "next/dynamic";
import { useT } from "#i18n";

const SapAreaChart = dynamic(() => import("@/components/charts/area-chart"), {
  ssr: false,
  loading: () => <div className="h-60 animate-pulse rounded-lg bg-muted" />,
});

export type RevenueChartCardProps = {
  data: Array<{ month: string; total: number; outstanding: number }>;
};

export function RevenueChartCard({ data }: RevenueChartCardProps) {
  const t = useT();
  const hasData = data.some((row) => row.total > 0);
  return (
    <section className="sap-card">
      <div className="space-y-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <h2 className="text-base font-semibold sm:text-lg">{t("Invoiced, last 6 months")}</h2>
          {hasData ? (<ul className="flex gap-4 text-sm text-muted-foreground">
              <li className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-chart-1" aria-hidden />{" "}{t("Invoiced")}
              </li>
              <li className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-chart-2" aria-hidden />{" "}{t("Outstanding")}
              </li>
            </ul>) : null}
        </div>
        {hasData ? (<SapAreaChart data={data} />) : (<p className="py-8 text-center text-sm text-muted-foreground">
            {t("Your monthly totals appear here once you send an invoice.")}
          </p>)}
      </div>
    </section>
  );
}
