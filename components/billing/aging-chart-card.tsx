"use client";

import dynamic from "next/dynamic";
import { useT } from "#i18n";

const SapBarChart = dynamic(() => import("@/components/charts/bar-chart"), {
  ssr: false,
  loading: () => <div className="h-55 animate-pulse rounded-lg bg-muted" />,
});

export type AgingChartCardProps = {
  data: Array<{ label: string; amount: number }>;
};

export function AgingChartCard({ data }: AgingChartCardProps) {
  const t = useT();
  if (!data.some((bucket) => bucket.amount > 0)) return null;
  return (
    <section className="sap-card">
      <div className="space-y-3 p-4 sm:p-5">
        <div>
          <h2 className="text-base font-semibold sm:text-lg">{t("How late unpaid invoices are")}</h2>
          <p className="text-sm text-muted-foreground">{t("Outstanding amount by days past the due date")}</p>
        </div>
        <SapBarChart data={data} />
      </div>
    </section>
  );
}
