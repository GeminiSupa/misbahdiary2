import { notFound } from "next/navigation";
import { Building2, SlidersHorizontal } from "lucide-react";
import { z } from "zod";
import { saveFirmAccess } from "@/app/[locale]/(app)/admin/plan-actions";
import { FirmActions } from "@/components/admin/firm-actions";
import { Facts, FirmPills, LogList, NeedsUpdate, Tiles } from "@/components/admin/parts";
import { PaymentList, RecordPayment } from "@/components/admin/payments";
import Link from "@/components/i18n/link";
import { AppPageHero, AppPageShell } from "@/components/layout/app-page-shell";
import { FormSheet, type Field } from "@/components/office/form-sheet";
import { Card } from "@/components/office/section";
import { StatusPill } from "@/components/ui/status-pill";
import { FEATURES, FEATURE_KEYS } from "@/lib/constants/plans";
import { pkr } from "@/lib/money";
import { formatSize, loadFirms, loadLog, loadPayments, loadPlans, loadUsers } from "@/lib/server/platform";
import { requireSuperAdmin } from "@/lib/server/super-admin";
import { formatDate } from "@/lib/time";
import { getT } from "#i18n";

export default async function FirmPage({ params }: { params: Promise<{ id: string }> }) {
  await requireSuperAdmin();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const [t, firms, users, plans, payments, log] = await Promise.all([
    getT(), loadFirms(id), loadUsers({ firm: id }), loadPlans(), loadPayments(id), loadLog({ firm: id }, 20),
  ]);
  if (!firms || !users || !payments) return <NeedsUpdate />;
  const firm = firms[0];
  if (!firm) notFound();

  const own = firm.own;
  const limit = (used: string | number, max: number, unit = "") => (max ? t("{0} of {1}", [used, `${max}${unit}`]) : String(used));
  const asText = (value: number | null | undefined) => (value === null || value === undefined ? "" : String(value));
  const limitField = (name: string, label: string, value: number | null | undefined): Field =>
    ({ name, label, type: "number", min: "0", optional: true, defaultValue: asText(value), placeholder: "As in the plan", hint: "Empty follows the plan. 0 means no limit." });

  return (
    <AppPageShell>
      <AppPageHero icon={<Building2 />} title={firm.name} />
      <div className="flex flex-wrap items-center gap-2"><FirmPills firm={firm} /></div>
      <FirmActions id={firm.id} name={firm.name} paused={firm.paused} />

      <Tiles items={[
        { label: "Users", value: limit(firm.users, firm.max_users), hint: t("{0} active in 30 days", [firm.active_users]) },
        { label: "Cases", value: limit(firm.cases, firm.max_cases), hint: t("{0} new in 30 days", [firm.new_cases]) },
        { label: "Clients", value: firm.clients, hint: t("Invoices: {0}", [firm.invoices]) },
        { label: "Files", value: limit(formatSize(firm.storage_bytes), firm.max_storage_mb, " MB"), hint: t("Documents: {0}", [firm.documents]) },
      ]} />

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Card title="Plan and features" action={
          <FormSheet
            trigger="Change" icon={<SlidersHorizontal />} size="sm" title="Plan and features" action={saveFirmAccess.bind(null, firm.id)}
            intro="Choose a plan, then change only what is different for this firm."
            fields={[
              { name: "plan", label: "Plan", type: "select", defaultValue: firm.plan_id, options: plans.map((plan) => ({ value: plan.id, label: plan.name })) },
              limitField("users", "Most users", own?.max_users),
              limitField("cases", "Most cases", own?.max_cases),
              limitField("storage", "File space (MB)", own?.max_storage_mb),
              ...FEATURE_KEYS.map((key): Field => ({
                name: key, label: FEATURES[key].label, type: "select",
                defaultValue: own?.features_on.includes(key) ? "on" : own?.features_off.includes(key) ? "off" : "plan",
                options: [{ value: "plan", label: "As in the plan" }, { value: "on", label: "On" }, { value: "off", label: "Off" }],
              })),
              { name: "note", label: "Private note", type: "textarea", optional: true, maxLength: 1000, defaultValue: own?.note ?? "", hint: "Only super admins see this." },
            ]}
          />
        }>
          <p>{t(firm.plan_name)}{firm.price_monthly ? ` · ${t("{0} a month", [pkr(firm.price_monthly)])}` : ""}</p>
          <ul className="flex flex-wrap gap-2">
            {FEATURE_KEYS.map((key) => {
              const off = firm.features_off.includes(key);
              return <li key={key}><StatusPill tone={off ? "neutral" : "success"}>{t(FEATURES[key].label)}: {off ? t("Off") : t("On")}</StatusPill></li>;
            })}
          </ul>
          {own?.note ? <p className="whitespace-pre-line break-words text-sm text-muted-foreground">{own.note}</p> : null}
        </Card>

        <Card title="Payments" action={<RecordPayment firms={[{ value: firm.id, label: firm.name }]} firmId={firm.id} price={firm.price_monthly} paidUntil={firm.paid_until} />}>
          <p className="text-sm text-muted-foreground">{t("Total paid: {0}", [pkr(firm.paid_total)])}</p>
          <PaymentList payments={payments} />
        </Card>

        <Card title="Details">
          <Facts rows={[
            ["Owner", firm.owner_id ? <Link key="o" href={`/admin/users/${firm.owner_id}`} className="underline underline-offset-4">{firm.owner_name || firm.owner_email || t("No name")}</Link> : null],
            ["Owner's email", firm.owner_email], ["Contact email", firm.contact_email], ["Contact phone", firm.contact_phone],
            ["Address", firm.address], ["Joined", t.date(formatDate(firm.created_at))],
            ["Last used", firm.last_seen ? t.date(formatDate(firm.last_seen)) : t("Never")],
          ]} />
        </Card>

        <Card title="People">
          {users.length ? (
            <ul className="divide-y divide-border">
              {users.map((user) => (
                <li key={user.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/admin/users/${user.id}`} className="font-medium underline-offset-4 hover:underline">{user.full_name || t("No name")}</Link>
                    {user.is_firm_owner ? <StatusPill tone="info">{t("Firm owner")}</StatusPill> : null}
                    {user.is_blocked ? <StatusPill tone="danger">{t("Blocked")}</StatusPill> : null}
                  </div>
                  <p className="break-all text-sm text-muted-foreground">{user.email}</p>
                  <p className="text-sm text-muted-foreground">
                    <span className="capitalize">{t(user.role?.replaceAll("_", " ")) || t("No role")}</span> · {user.last_seen ? t("Last used {0}", [t.date(formatDate(user.last_seen))]) : t("Never used")}
                  </p>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-muted-foreground">{t("Nobody belongs to this firm.")}</p>}
        </Card>
      </div>

      <Card title="Recent activity" note="Shows what was done and by whom, without client or case names."><LogList entries={log} /></Card>
    </AppPageShell>
  );
}
