import { Plus } from "lucide-react";
import { deleteFirmPayment, recordFirmPayment } from "@/app/[locale]/(app)/admin/plan-actions";
import Link from "@/components/i18n/link";
import { ActionButton } from "@/components/office/action-button";
import { FormSheet, type Option } from "@/components/office/form-sheet";
import { FIRM_PAYMENT_METHODS } from "@/lib/constants/plans";
import { pkr } from "@/lib/money";
import type { FirmPayment } from "@/lib/server/platform";
import { formatDate, pakistanDate } from "@/lib/time";
import { useT } from "#i18n";

/** The same day next month, or its last day: 31 January gives 28 February. */
function monthLater(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  const last = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, month, Math.min(day, last))).toISOString().slice(0, 10);
}

export function RecordPayment({ firms, firmId, price, paidUntil }: { firms: Option[]; firmId?: string; price?: number; paidUntil?: string | null }) {
  const today = pakistanDate();
  return (
    <FormSheet
      trigger="Record payment" icon={<Plus />} size="sm" title="Record a payment" submit="Save payment"
      intro="Write down money a firm has already paid you. This does not charge anyone."
      action={recordFirmPayment}
      fields={[
        { name: "firm", label: "Firm", type: "select", options: firms, defaultValue: firmId },
        { name: "amount", label: "Amount (PKR)", type: "money", defaultValue: price ? String(price) : "" },
        { name: "method", label: "How was it paid?", type: "select", options: Object.entries(FIRM_PAYMENT_METHODS).map(([value, label]) => ({ value, label })) },
        { name: "reference", label: "Reference", optional: true, maxLength: 120, hint: "Transaction ID or cheque number." },
        { name: "paidOn", label: "Paid on", type: "date", defaultValue: today, max: today },
        { name: "until", label: "Paid until", type: "date", defaultValue: monthLater(paidUntil && paidUntil > today ? paidUntil : today), hint: "The firm shows as payment due after this day." },
      ]}
    />
  );
}

export function PaymentList({ payments, withFirm = false }: { payments: FirmPayment[]; withFirm?: boolean }) {
  const t = useT();
  if (!payments.length) return <p className="text-sm text-muted-foreground">{t("No payments yet.")}</p>;
  return (
    <ul className="divide-y divide-border">
      {payments.map((payment) => (
        <li key={payment.id} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
          <div className="min-w-0">
            <p className="font-semibold"><bdi>{pkr(payment.amount)}</bdi></p>
            {withFirm ? (
              <p>{payment.firm_id ? <Link href={`/admin/firms/${payment.firm_id}`} className="underline underline-offset-4">{payment.firm_name}</Link> : t("{0} (deleted)", [payment.firm_name])}</p>
            ) : null}
            <p className="break-words text-sm text-muted-foreground">
              {t(FIRM_PAYMENT_METHODS[payment.method])}{payment.reference ? <> <bdi>{payment.reference}</bdi></> : null} · {t.date(formatDate(payment.paid_on))} · {t("Paid until {0}", [t.date(formatDate(payment.covers_until))])}
            </p>
          </div>
          <ActionButton
            action={deleteFirmPayment.bind(null, payment.id)} label="Delete" variant="ghost" done="Payment deleted"
            confirm={{ title: "Delete this payment?", description: "Do this only for a payment recorded by mistake. It comes off your totals.", button: "Delete payment" }}
          />
        </li>
      ))}
    </ul>
  );
}
