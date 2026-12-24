import Link from "@/components/i18n/link";
import { StatBody, statTileClass } from "@/components/ui/stat-tile";
import { useT } from "#i18n";

type KpiRow = {
  label: string;
  value: string | number;
  hint: string;
  href?: string;
};

export function DashboardKpiCards({ kpis }: { kpis: KpiRow[] }) {
  const t = useT();
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-3">
      {kpis.map((kpi) => {
        const body = <StatBody label={t(kpi.label)} value={kpi.value} hint={t(kpi.hint)} />;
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
