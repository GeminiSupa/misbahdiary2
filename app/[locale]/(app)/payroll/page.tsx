import { Plus, Printer, Wallet } from "lucide-react";
import { cancelSalaries, saveEmployee, setEmployeeActive } from "@/app/[locale]/(app)/payroll/actions";
import Link from "@/components/i18n/link";
import { AppPageHero, AppPageShell } from "@/components/layout/app-page-shell";
import { ActionButton } from "@/components/office/action-button";
import { FormSheet, type Field } from "@/components/office/form-sheet";
import { PayForm } from "@/components/office/pay-form";
import { Card, Closed } from "@/components/office/section";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StatusPill } from "@/components/ui/status-pill";
import { pageMetadata } from "@/lib/i18n/metadata";
import { pkr } from "@/lib/money";
import { SALARY_TAX_UNTIL } from "@/lib/payroll-tax";
import { getAccounts, getOffices } from "@/lib/server/accounts";
import { getMember } from "@/lib/server/office";
import { formatDate, pakistanDate } from "@/lib/time";
import { getT } from "#i18n";

export const generateMetadata = pageMetadata({ title: "Payroll" });

const monthName = (month: string) => new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

export default async function PayrollPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  const t = await getT();
  const { db, firmId, isPrincipal } = await getMember();
  if (!isPrincipal) return <Closed reason="role" />;
  const { state, accounts, receipts } = await getAccounts();
  if (state === "off") return <Closed reason="off" />;
  if (state === "new") {
    return (
      <AppPageShell>
        <AppPageHero icon={<Wallet />} title="Payroll" />
        <EmptyState icon={<Wallet />} title="Set up your accounts first" description="Salaries are posted to your accounts, so those come first. It takes one tap." action={<Button asChild><Link href="/accounts">{t("Open Accounts")}</Link></Button>} />
      </AppPageShell>
    );
  }

  const today = pakistanDate();
  const asked = (await searchParams).month ?? "";
  const month = /^20\d{2}-(0[1-9]|1[0-2])$/.test(asked) && asked <= today.slice(0, 7) ? asked : today.slice(0, 7);
  const [{ data: employees }, { data: runs }, { data: slips }, offices] = await Promise.all([
    db.from("payroll_employees").select("*").eq("firm_id", firmId).order("name"),
    db.from("payroll_runs").select("id, month, paid_on, cancelled_at").eq("firm_id", firmId).order("created_at", { ascending: false }).limit(24),
    db.from("payslips").select("run_id, employee_id, month, net, cancelled").eq("firm_id", firmId).order("month", { ascending: false }).limit(1000),
    getOffices(),
  ]);

  const fields = (e?: Record<string, string | number | null>): Field[] => {
    const value = (key: string) => (e ? String(e[key] ?? "") : undefined);
    return [
      { name: "name", label: "Name", maxLength: 120, defaultValue: value("name") },
      { name: "designation", label: "Job title", maxLength: 80, optional: true, defaultValue: value("designation") },
      ...(offices.length ? [{ name: "office", label: "Office", type: "select", optional: true, placeholder: "Main office", options: offices.map((o) => ({ value: o.id, label: o.name })), defaultValue: value("office_id") } satisfies Field] : []),
      { name: "salary", label: "Monthly salary (PKR)", type: "money", min: "1", defaultValue: value("salary") },
      { name: "allowances", label: "Monthly allowances (PKR)", type: "money", optional: true, defaultValue: value("allowances") },
      {
        name: "tax", label: "Income tax each month (PKR)", type: "money", optional: today <= SALARY_TAX_UNTIL, defaultValue: value("income_tax"),
        hint: today <= SALARY_TAX_UNTIL ? "Leave empty and we work it out with the salary tax rates for July 2026 to June 2027. Enter it yourself if some pay is exempt." : "Enter the tax for the current tax year.",
      },
      { name: "eobiEmployee", label: "EOBI from the salary (PKR)", type: "money", optional: true, defaultValue: value("eobi_employee"), hint: "The employee's share, if your office is registered with EOBI." },
      { name: "eobiEmployer", label: "EOBI you pay (PKR)", type: "money", optional: true, defaultValue: value("eobi_employer"), hint: "Your share, on top of the salary." },
    ];
  };

  const active = employees?.filter((e) => e.active) ?? [];
  const left = employees?.filter((e) => !e.active) ?? [];
  const paidThisMonth = new Set(slips?.filter((s) => !s.cancelled && s.month.startsWith(month)).map((s) => s.employee_id));
  const due = active.filter((e) => !paidThisMonth.has(e.id));

  return (
    <AppPageShell>
      <AppPageHero icon={<Wallet />} title="Payroll" actions={<FormSheet trigger="Add employee" icon={<Plus />} variant="default" title="Add employee" fields={fields()} action={saveEmployee.bind(null, null)} />} />
      {!employees?.length ? (
        <EmptyState icon={<Wallet />} title="No employees yet" description="Add the people you pay each month. You then record salaries and print payslips." />
      ) : (
        <>
          <Card title={t("Salaries for {0}", [t.date(monthName(month))])} action={
            <form className="flex items-end gap-2"><div><Label htmlFor="month" className="sr-only">{t("Month")}</Label><Input id="month" name="month" type="month" defaultValue={month} max={today.slice(0, 7)} /></div><Button type="submit" variant="outline">{t("Show")}</Button></form>
          }>
            {due.length ? (
              <PayForm
                key={`${month}${due.map((e) => `${e.id}${e.salary}${e.allowances}${e.income_tax}${e.eobi_employee}`).join()}`}
                month={month} today={today} account={receipts ?? undefined}
                accounts={accounts.filter((a) => a.is_money).map((a) => ({ value: a.id, label: a.name }))}
                people={due.map((e) => ({ id: e.id, name: e.name, pay: Number(e.salary) + Number(e.allowances), taken: Number(e.income_tax) + Number(e.eobi_employee) }))}
              />
            ) : <p className="text-sm text-muted-foreground">{t("Everyone is paid for this month.")}</p>}
          </Card>
          {runs?.length ? (
            <Card title="Paid salaries">
              <ul className="divide-y divide-border">
                {runs.map((run) => {
                  const own = slips?.filter((s) => s.run_id === run.id) ?? [];
                  return (
                    <li key={run.id} className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0">
                      <div>
                        <p className="font-semibold">{t.date(monthName(run.month.slice(0, 7)))} <bdi className="font-normal">{pkr(own.reduce((s, x) => s + Number(x.net), 0))}</bdi></p>
                        <p className="text-sm text-muted-foreground">{t("Paid on {0}", [t.date(formatDate(run.paid_on))])} · {own.length === 1 ? t("1 person") : t("{0} people", [own.length])}</p>
                      </div>
                      {run.cancelled_at ? <StatusPill>{t("Cancelled")}</StatusPill> : (
                        <div className="flex gap-2">
                          <Button asChild variant="outline" size="sm"><Link href={`/payroll/${run.id}`}><Printer />{t("Payslips")}</Link></Button>
                          <ActionButton action={cancelSalaries.bind(null, run.id)} label="Cancel the salaries" variant="ghost" confirm={{ title: "Cancel these salaries?", description: "The accounts are corrected with an opposite entry. You can then pay the month again.", button: "Cancel the salaries" }} />
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </Card>
          ) : null}
          <Card title="Employees">
            <ul className="divide-y divide-border">
              {[...active, ...left].map((e) => (
                <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="break-words font-semibold">{e.name} {e.active ? null : <StatusPill>{t("Left")}</StatusPill>}</p>
                    <p className="text-sm text-muted-foreground">{[e.designation, t("{0} a month", [pkr(Number(e.salary) + Number(e.allowances))]), Number(e.income_tax) ? t("Tax {0}", [pkr(Number(e.income_tax))]) : null].filter(Boolean).join(" · ")}</p>
                  </div>
                  <div className="flex gap-2">
                    {e.active ? <FormSheet key={JSON.stringify(e)} trigger="Edit" size="sm" title="Edit employee" fields={fields(e)} action={saveEmployee.bind(null, e.id)} /> : null}
                    <ActionButton action={setEmployeeActive.bind(null, e.id, !e.active)} label={e.active ? "Has left" : "Bring back"} variant="ghost" />
                  </div>
                </li>
              ))}
            </ul>
          </Card>
          <p className="text-sm text-muted-foreground">{t("Check tax and EOBI with your accountant. Record what you pay to FBR and EOBI under Money out in Accounts.")}</p>
        </>
      )}
    </AppPageShell>
  );
}
