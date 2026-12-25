import { Layers, Plus } from "lucide-react";
import { deletePlan, makeDefaultPlan, savePlan } from "@/app/[locale]/(app)/admin/plan-actions";
import { NeedsUpdate } from "@/components/admin/parts";
import Link from "@/components/i18n/link";
import { AppPageHero, AppPageShell } from "@/components/layout/app-page-shell";
import { ActionButton } from "@/components/office/action-button";
import { FormSheet, type Field } from "@/components/office/form-sheet";
import { Card } from "@/components/office/section";
import { StatusPill } from "@/components/ui/status-pill";
import { FEATURES, FEATURE_KEYS, type Plan } from "@/lib/constants/plans";
import { pkr } from "@/lib/money";
import { loadFirms, loadPlans } from "@/lib/server/platform";
import { requireSuperAdmin } from "@/lib/server/super-admin";
import { getT } from "#i18n";

function planFields(plan?: Plan): Field[] {
  const number = (value?: number) => (value ? String(value) : "");
  const limit = { type: "number", min: "0", optional: true, hint: "Leave empty for no limit." } as const;
  return [
    { name: "name", label: "Name", maxLength: 60, defaultValue: plan?.name },
    { name: "price", label: "Price a month (PKR)", type: "money", optional: true, defaultValue: number(plan?.price_monthly), hint: "Leave empty if it is free." },
    { name: "users", label: "Most users", ...limit, defaultValue: number(plan?.max_users) },
    { name: "cases", label: "Most cases", ...limit, defaultValue: number(plan?.max_cases) },
    { name: "storage", label: "File space (MB)", ...limit, defaultValue: number(plan?.max_storage_mb) },
    ...FEATURE_KEYS.map((key): Field => ({ name: key, label: FEATURES[key].label, type: "checkbox", optional: true, defaultValue: plan?.features_off.includes(key) ? "" : "yes" })),
  ];
}

export default async function PlansPage() {
  await requireSuperAdmin();
  const [t, plans, firms] = await Promise.all([getT(), loadPlans(), loadFirms()]);

  return (
    <AppPageShell>
      <AppPageHero
        icon={<Layers />} title="Plans" description="What each plan costs and includes. Cases, calendar, clients and billing are in every plan."
        actions={firms ? <FormSheet trigger="New plan" icon={<Plus />} variant="default" title="New plan" action={savePlan.bind(null, null)} fields={planFields()} /> : null}
      />
      {!firms ? <NeedsUpdate /> : (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          {plans.map((plan) => {
            const count = firms.filter((firm) => firm.plan_id === plan.id).length;
            return (
              <Card key={plan.id} title={plan.name} action={plan.is_default ? <StatusPill tone="brand">{t("New firms start here")}</StatusPill> : null}>
                <p className="text-lg font-bold">{plan.price_monthly ? t("{0} a month", [pkr(plan.price_monthly)]) : t("Free")}</p>
                <p className="text-sm">
                  {plan.max_users ? t("Up to {0} users", [plan.max_users]) : t("Any number of users")} · {plan.max_cases ? t("Up to {0} cases", [plan.max_cases]) : t("Any number of cases")} · {plan.max_storage_mb ? t("{0} MB of files", [plan.max_storage_mb]) : t("No limit on files")}
                </p>
                <p className="text-sm text-muted-foreground">
                  {plan.features_off.length ? t("Not included: {0}", [FEATURE_KEYS.filter((key) => plan.features_off.includes(key)).map((key) => t(FEATURES[key].label)).join(t(", "))]) : t("Includes every feature")}
                </p>
                <Link href={`/admin/firms?show=${plan.id}`} className="inline-flex min-h-10 items-center text-sm underline underline-offset-4">{t("Firms on this plan: {0}", [count])}</Link>
                <div className="flex flex-wrap gap-2">
                  <FormSheet trigger="Change" size="sm" title="Change plan" intro={count ? "This changes the plan for every firm on it at once." : undefined} action={savePlan.bind(null, plan.id)} fields={planFields(plan)} />
                  {plan.is_default ? null : (
                    <>
                      <ActionButton action={makeDefaultPlan.bind(null, plan.id)} label="Use for new firms" done="New firms start on this plan"
                        confirm={{ title: "Start new firms on this plan?", description: "Firms you already have stay on the plan they are on.", button: "Use for new firms" }} />
                      {count ? null : <ActionButton action={deletePlan.bind(null, plan.id)} label="Delete" variant="ghost" done="Plan deleted"
                        confirm={{ title: "Delete this plan?", description: "No firm is on it.", button: "Delete plan" }} />}
                    </>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </AppPageShell>
  );
}
