import Link from "next/link";
import { StatBody, statTileClass } from "@/components/ui/stat-tile";

type KpiRow = {
  label: string;
  value: string | number;
  hint: string;
  href?: string;
};

export function DashboardKpiCards({ kpis }: { kpis: KpiRow[] }) {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-3">
      {kpis.map((kpi) => {
        const body = <StatBody label={kpi.label} value={kpi.value} hint={kpi.hint} />;
        return kpi.href ? (
          <Link key={kpi.label} href={kpi.href} className={statTileClass}>
            {body}
          </Link>
        ) : (
          <div key={kpi.label} className={statTileClass}>
            {body}
          </div>
        );
      })}
    </div>
  );
}
