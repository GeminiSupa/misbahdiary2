import { Building2 } from "lucide-react";
import { FirmList } from "@/components/admin/firm-list";
import { NeedsUpdate } from "@/components/admin/parts";
import Link from "@/components/i18n/link";
import { AppPageHero, AppPageShell } from "@/components/layout/app-page-shell";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { formatSize, loadFirms, loadPlans } from "@/lib/server/platform";
import { requireSuperAdmin } from "@/lib/server/super-admin";
import { getT } from "#i18n";

export default async function FirmsPage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  await requireSuperAdmin();
  const t = await getT();
  const [firms, plans, { show }] = await Promise.all([loadFirms(), loadPlans(), searchParams]);
  const known = ["payment_due", "full", "quiet", "paused", ...plans.map((plan) => plan.id)];
  const initialShow = show && known.includes(show) ? show : "all";

  return (
    <AppPageShell>
      <AppPageHero
        icon={<Building2 />}
        title="All Firms"
        actions={<Button asChild><Link href="/admin/firms/create"><Building2 className="h-4 w-4" />{t("Create firm")}</Link></Button>}
      />
      {!firms ? <NeedsUpdate /> : firms.length === 0 ? <EmptyState icon={<Building2 />} title="No firms yet" /> : (
        <FirmList
          key={initialShow}
          initialShow={initialShow}
          plans={plans.map(({ id, name }) => ({ id, name }))}
          firms={firms.map((f) => ({
            id: f.id, name: f.name, owner_name: f.owner_name, owner_email: f.owner_email, contact_email: f.contact_email, created_at: f.created_at,
            users: f.users, max_users: f.max_users, cases: f.cases, clients: f.clients, last_seen: f.last_seen, storage: formatSize(f.storage_bytes),
            plan_id: f.plan_id, plan_name: f.plan_name, paused: f.paused, payment_due: f.payment_due, full: f.full, quiet: f.quiet,
          }))}
        />
      )}
    </AppPageShell>
  );
}
