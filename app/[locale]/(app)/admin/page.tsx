import { Building2, ChevronRight, ShieldCheck } from "lucide-react";
import { GrowthCard } from "@/components/admin/growth-card";
import { NeedsUpdate, Tiles } from "@/components/admin/parts";
import Link from "@/components/i18n/link";
import { AppPageHero, AppPageShell } from "@/components/layout/app-page-shell";
import { Card } from "@/components/office/section";
import { Button } from "@/components/ui/button";
import { pkr } from "@/lib/money";
import { formatSize, isRecent, loadFirms, loadPayments, loadUsers, moneyFigures, type AdminFirm } from "@/lib/server/platform";
import { requireSuperAdmin } from "@/lib/server/super-admin";
import { supabaseAdminClient } from "@/lib/supabase/admin";
import { pakistanDate } from "@/lib/time";
import { getT } from "#i18n";

/** How many were made in each of the last six months, in Pakistan time. */
function byMonth(dates: string[]) {
  const [year, month] = pakistanDate().split("-").map(Number);
  const counts = new Map<string, number>();
  for (const date of dates) {
    const key = pakistanDate(date).slice(0, 7);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return Array.from({ length: 6 }, (_, index) => {
    const start = new Date(Date.UTC(year, month - 6 + index, 1));
    return { label: start.toLocaleString("en", { month: "short", timeZone: "UTC" }), amount: counts.get(start.toISOString().slice(0, 7)) ?? 0 };
  });
}

export default async function AdminPage() {
  await requireSuperAdmin();
  const [t, firms, users, payments, listings] = await Promise.all([
    getT(), loadFirms(), loadUsers(), loadPayments(),
    supabaseAdminClient.from("lawyer_listings").select("id", { count: "exact", head: true }).or("status.eq.pending,and(status.eq.approved,card_path.not.is.null)"),
  ]);
  if (!firms || !users || !payments) return <NeedsUpdate />;

  const total = (pick: (firm: AdminFirm) => number) => firms.reduce((sum, firm) => sum + pick(firm), 0);
  const recent = (items: { created_at: string }[]) => items.filter((item) => isRecent(item.created_at)).length;
  const money = moneyFigures(firms, payments);
  const todo = [
    { label: "Lawyer listings to check", count: listings.count ?? 0, href: "/admin/lawyers" },
    { label: "Firms with a payment due", count: firms.filter((firm) => firm.payment_due).length, href: "/admin/firms?show=payment_due" },
    { label: "Firms at a limit of their plan", count: firms.filter((firm) => firm.full).length, href: "/admin/firms?show=full" },
    { label: "Firms nobody used for 30 days", count: firms.filter((firm) => firm.quiet).length, href: "/admin/firms?show=quiet" },
    { label: "Paused firms", count: firms.filter((firm) => firm.paused).length, href: "/admin/firms?show=paused" },
    { label: "People who signed up but have no firm", count: users.filter((user) => !user.firm_id && !user.is_portal_client && !user.is_super_admin).length, href: "/admin/users?show=none" },
  ].filter((item) => item.count > 0);
  const months = { firms: byMonth(firms.map((firm) => firm.created_at)), users: byMonth(users.map((user) => user.created_at)) };
  const localMonth = (data: typeof months.firms) => data.map((month) => ({ ...month, label: t.date(month.label) }));

  return (
    <AppPageShell>
      <AppPageHero
        icon={<ShieldCheck />} title="Super admin"
        actions={<Button asChild><Link href="/admin/firms/create"><Building2 className="h-4 w-4" />{t("Create firm")}</Link></Button>}
      />
      <Tiles items={[
        { label: "Firms", value: firms.length, hint: t("{0} new in 30 days", [recent(firms)]) },
        { label: "Active firms", value: firms.filter((firm) => firm.active_users > 0).length, hint: "Used in the last 30 days" },
        { label: "Users", value: users.length, hint: t("{0} new in 30 days", [recent(users)]) },
        { label: "Active users", value: users.filter((user) => isRecent(user.last_seen)).length, hint: "Used in the last 30 days" },
        { label: "Cases", value: total((firm) => firm.cases), hint: t("{0} new in 30 days", [total((firm) => firm.new_cases)]) },
        { label: "Clients", value: total((firm) => firm.clients), hint: t("Invoices: {0}", [total((firm) => firm.invoices)]) },
        { label: "Files", value: formatSize(total((firm) => firm.storage_bytes)), hint: t("Documents: {0}", [total((firm) => firm.documents)]) },
        { label: "Received this month", value: pkr(money.thisMonth), hint: t("Expected each month: {0}", [pkr(money.expected)]) },
      ]} />

      {todo.length ? (
        <Card title="Needs a look">
          <ul className="divide-y divide-border">
            {todo.map((item) => (
              <li key={item.label}>
                <Link href={item.href} className="flex min-h-12 items-center gap-3 py-2 hover:bg-muted/50">
                  <span className="min-w-0 flex-1">{t(item.label)}</span>
                  <span className="font-bold tabular-nums">{item.count}</span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <GrowthCard title="New firms each month" name="Firms" data={localMonth(months.firms)} />
        <GrowthCard title="New users each month" name="Users" data={localMonth(months.users)} />
      </div>
    </AppPageShell>
  );
}
