import { Banknote } from "lucide-react";
import { NeedsUpdate, Tiles } from "@/components/admin/parts";
import { PaymentList, RecordPayment } from "@/components/admin/payments";
import Link from "@/components/i18n/link";
import { AppPageHero, AppPageShell } from "@/components/layout/app-page-shell";
import { Card } from "@/components/office/section";
import { pkr } from "@/lib/money";
import { loadFirms, loadPayments, moneyFigures } from "@/lib/server/platform";
import { requireSuperAdmin } from "@/lib/server/super-admin";
import { formatDate } from "@/lib/time";
import { getT } from "#i18n";

const SHOWN = 200;

export default async function PaymentsPage() {
  await requireSuperAdmin();
  const [t, firms, payments] = await Promise.all([getT(), loadFirms(), loadPayments()]);
  if (!firms || !payments) return <NeedsUpdate />;
  const money = moneyFigures(firms, payments);
  const due = firms.filter((firm) => firm.payment_due);

  return (
    <AppPageShell>
      <AppPageHero icon={<Banknote />} title="Payments" description="Money firms pay you for their plan."
        actions={<RecordPayment firms={firms.map((firm) => ({ value: firm.id, label: firm.name })).sort((a, b) => a.label.localeCompare(b.label))} />} />
      <Tiles items={[
        { label: "Received this month", value: pkr(money.thisMonth) },
        { label: "Received in total", value: pkr(money.total) },
        { label: "Expected each month", value: pkr(money.expected), hint: "Prices of the plans firms are on" },
        { label: "Payment due", value: due.length, tone: due.length ? "danger" : undefined, hint: "Firms on a paid plan" },
      ]} />
      {due.length ? (
        <Card title="Payment due" note="Nothing is switched off by itself. Pause a firm from its page if you need to.">
          <ul className="divide-y divide-border">
            {due.map((firm) => (
              <li key={firm.id} className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0">
                <Link href={`/admin/firms/${firm.id}`} className="font-medium underline underline-offset-4">{firm.name}</Link>
                <span className="text-sm text-muted-foreground"><bdi>{pkr(firm.price_monthly)}</bdi> · {firm.paid_until ? t("Paid until {0}", [t.date(formatDate(firm.paid_until))]) : t("Never paid")}</span>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}
      <Card title="All payments" note={payments.length > SHOWN ? t("Showing the latest {0}. Older ones are on each firm's page.", [SHOWN]) : undefined}>
        <PaymentList payments={payments.slice(0, SHOWN)} withFirm />
      </Card>
    </AppPageShell>
  );
}
