import { notFound } from "next/navigation";
import { AppPageShell } from "@/components/layout/app-page-shell";
import { PrintButton } from "@/components/office/print-button";
import { Closed, MoneyTable } from "@/components/office/section";
import { pageMetadata } from "@/lib/i18n/metadata";
import { getMember } from "@/lib/server/office";
import { formatDate } from "@/lib/time";
import { getT } from "#i18n";

export const generateMetadata = pageMetadata({ title: "Payslips" });

export default async function PayslipsPage({ params }: { params: Promise<{ run: string }> }) {
  const t = await getT();
  const { db, firmId, firmName, isPrincipal } = await getMember();
  if (!isPrincipal) return <Closed reason="role" />;
  const { run: id } = await params;
  const [{ data: run }, { data: slips }] = await Promise.all([
    db.from("payroll_runs").select("month, paid_on, cancelled_at").eq("id", id).eq("firm_id", firmId).maybeSingle(),
    db.from("payslips").select("*").eq("run_id", id).eq("firm_id", firmId).order("name"),
  ]);
  if (!run || !slips?.length) notFound();
  const month = new Date(`${run.month}T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

  return (
    <AppPageShell>
      <div className="flex items-center justify-between gap-3 print:hidden"><h1 className="text-xl font-bold sm:text-2xl">{t("Payslips")}</h1><PrintButton /></div>
      {slips.map((slip) => {
        const rows = (list: [string, string][]) => list.map(([key, label]) => ({ key, label, amount: Number(slip[key]) })).filter((r) => r.amount > 0);
        const pay = rows([["salary", "Salary"], ["allowances", "Allowances"], ["bonus", "Bonus"]]);
        const cuts = rows([["income_tax", "Income tax"], ["eobi_employee", "EOBI"], ["deduction", "Other deduction"]]);
        return (
          <article key={slip.id} className="sap-card break-inside-avoid print:break-after-page print:border-0 print:shadow-none">
            <div className="sap-card-body mx-auto w-full max-w-xl md:p-6">
              <p className="text-sm text-muted-foreground">{firmName}</p>
              <h2 className="text-lg font-bold">{t("Payslip for {0}", [t.date(month)])}</h2>
              <p><span className="font-semibold">{slip.name}</span>{slip.designation ? `, ${slip.designation}` : ""}</p>
              <p className="text-sm text-muted-foreground">{run.cancelled_at ? t("Cancelled") : t("Paid on {0}", [t.date(formatDate(run.paid_on))])}</p>
              <MoneyTable rows={pay} total={{ label: "Total pay", amount: pay.reduce((s, r) => s + r.amount, 0) }} />
              {cuts.length ? <MoneyTable rows={cuts} total={{ label: "Total deductions", amount: cuts.reduce((s, r) => s + r.amount, 0) }} /> : null}
              <MoneyTable rows={[]} total={{ label: "Paid to you", amount: Number(slip.net) }} />
            </div>
          </article>
        );
      })}
    </AppPageShell>
  );
}
