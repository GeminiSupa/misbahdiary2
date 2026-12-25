"use client";

import dynamic from "next/dynamic";
import { useT } from "#i18n";

const SapBarChart = dynamic(() => import("@/components/charts/bar-chart"), {
  ssr: false,
  loading: () => <div className="h-55 animate-pulse rounded-lg bg-muted" />,
});

export function GrowthCard({ title, name, data }: { title: string; name: string; data: { label: string; amount: number }[] }) {
  const t = useT();
  return (
    <section className="sap-card">
      <div className="space-y-3 p-4 sm:p-5">
        <h2 className="text-base font-semibold sm:text-lg">{t(title)}</h2>
        {data.some((month) => month.amount) ? <SapBarChart data={data} name={t(name)} /> : <p className="text-sm text-muted-foreground">{t("Nothing yet.")}</p>}
      </div>
    </section>
  );
}
