import { notFound } from "next/navigation";
import { tellFirmIPaid } from "@/app/[locale]/pay/actions";
import { CopyButton } from "@/components/office/copy-button";
import { OfficeForm } from "@/components/office/form-sheet";
import { StatusPill } from "@/components/ui/status-pill";
import { pageMetadata } from "@/lib/i18n/metadata";
import { pkr } from "@/lib/money";
import { PAY_METHODS, getPayment, type PayMethod } from "@/lib/server/pay";
import { formatDate, pakistanDate } from "@/lib/time";
import { getT } from "#i18n";

export const generateMetadata = pageMetadata({ title: "Pay an invoice" });
export const dynamic = "force-dynamic";

export default async function PayPage({ params }: { params: Promise<{ token: string }> }) {
  const t = await getT();
  const { token } = await params;
  const payment = await getPayment(token);
  if (!payment) notFound();
  const { invoice, left, ways, claims } = payment;
  const today = pakistanDate();
  const status = { waiting: ["Waiting for the firm", "warning"], confirmed: ["Received", "success"], rejected: ["Not received", "danger"] } as const;

  return (
    <>
      <div>
        <p className="text-sm text-muted-foreground">{t("Invoice {0} from {1}", [invoice.invoice_number, payment.firmName])}</p>
        <h1 className="mt-1 text-3xl font-bold tabular-nums"><bdi>{pkr(left)}</bdi></h1>
        <p className="text-sm text-muted-foreground">{left === 0 ? t("This invoice is paid. Thank you.") : invoice.due_date ? t("Due {0}", [t.date(formatDate(invoice.due_date))]) : null}</p>
      </div>
      {left > 0 ? (
        <>
          <section className="space-y-3 rounded-xl border border-border bg-card p-4 sm:p-5">
            <h2 className="font-semibold">{t("1. Pay from your own bank or wallet app")}</h2>
            <p className="text-sm">{t("Account name: {0}", [payment.accountTitle])}</p>
            <dl className="divide-y divide-border">
              {ways.map(([way, value]) => (
                <div key={way} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0"><dt className="text-sm text-muted-foreground">{t(PAY_METHODS[way])}{way === "bank" && payment.bankName ? `, ${payment.bankName}` : ""}</dt><dd className="break-all font-medium" dir="ltr">{value}</dd></div>
                  <CopyButton text={value} />
                </div>
              ))}
            </dl>
            <p className="text-sm text-muted-foreground">{t("Check that your app shows this account name before you send. Lawyer Diary does not take or hold the money.")}</p>
          </section>
          {ways.length ? (
            <section className="space-y-3 rounded-xl border border-border bg-card p-4 sm:p-5">
              <h2 className="font-semibold">{t("2. Tell the firm you paid")}</h2>
              <OfficeForm
                key={claims.length} submit="Send" action={tellFirmIPaid.bind(null, token)}
                fields={[
                  { name: "amount", label: "Amount (PKR)", type: "money", min: "0.01", defaultValue: String(left) },
                  { name: "method", label: "How did you pay?", type: "select", options: ways.map(([way]) => ({ value: way, label: PAY_METHODS[way] })) },
                  { name: "reference", label: "Transaction number", maxLength: 60, hint: "Your bank or wallet shows it after you pay." },
                  { name: "date", label: "Date", type: "date", defaultValue: today, max: today },
                ]}
              />
            </section>
          ) : null}
        </>
      ) : null}
      {claims.length ? (
        <section className="space-y-2 rounded-xl border border-border bg-card p-4 sm:p-5">
          <h2 className="font-semibold">{t("Payments you told the firm about")}</h2>
          <ul className="divide-y divide-border">
            {claims.map((claim) => {
              const [label, tone] = status[claim.status as keyof typeof status];
              return <li key={claim.id} className="flex items-center justify-between gap-3 py-2.5 text-sm"><span><bdi>{pkr(Number(claim.amount))}</bdi>{t(", ")}{t(PAY_METHODS[claim.method as PayMethod])}{t(", ")}<bdi>{claim.reference}</bdi></span><StatusPill tone={tone}>{t(label)}</StatusPill></li>;
            })}
          </ul>
        </section>
      ) : null}
    </>
  );
}
