import { decideClaim, savePaymentDetails } from "@/app/[locale]/(app)/billing/payment-actions";
import { ActionButton } from "@/components/office/action-button";
import { FormSheet } from "@/components/office/form-sheet";
import { Card } from "@/components/office/section";
import { getFirmPlace } from "@/lib/server/firm-place";
import { getMember } from "@/lib/server/office";
import { PAY_METHODS, type PayMethod } from "@/lib/server/pay";
import { formatDate } from "@/lib/time";
import { getT } from "#i18n";
import { getFirmAccess } from "@/lib/server/firm-access";

/** How clients pay the firm, and payments they say they made. */
export async function PaymentsCard() {
  const t = await getT();
  const { money } = await getFirmPlace();
  const { db, firmId, isPrincipal } = await getMember();
  const [details, claims] = await Promise.all([
    db.from("firm_payment_details").select("*").eq("firm_id", firmId).maybeSingle(),
    db.from("payment_claims").select("id, amount, method, reference, paid_on, invoice:invoices(invoice_number)").eq("firm_id", firmId).eq("status", "waiting").order("created_at"),
  ]);
  if (details.error) return null;
  const d = details.data;
  const waiting = (claims.data ?? []) as unknown as { id: string; amount: number; method: PayMethod; reference: string; paid_on: string; invoice: { invoice_number: string } | null }[];
  const closed = (await getFirmAccess(firmId)).featuresOff.includes("payment_links");
  if ((!isPrincipal || closed) && !waiting.length) return null;
  return (
    <Card
      title={waiting.length ? "Clients say they paid" : "Online payments"}
      note={waiting.length ? "Check your bank or wallet first. The invoice changes only when you confirm." : d ? "Use Payment link on an invoice to send it to your client. The money goes straight to your account." : "Add your Raast ID, bank account or wallet. You can then send clients a payment link for any invoice. The money goes straight to your account."}
      action={isPrincipal && !closed ? (
        <FormSheet
          key={d?.updated_at} trigger={d ? "Change how clients pay" : "Add how clients pay"} size="sm" variant={d ? "outline" : "default"} title="How clients pay you" action={savePaymentDetails}
          intro="Clients see these details on your payment links. Fill in at least one way to pay."
          fields={[
            { name: "title", label: "Name on the account", maxLength: 120, defaultValue: d?.account_title },
            { name: "raast", label: "Raast ID", optional: true, defaultValue: d?.raast_id ?? "", placeholder: "03001234567" },
            { name: "iban", label: "IBAN", optional: true, maxLength: 34, defaultValue: d?.iban ?? "", placeholder: "PK36SCBL0000001123456702" },
            { name: "bank", label: "Bank name", optional: true, maxLength: 80, defaultValue: d?.bank_name ?? "" },
            { name: "easypaisa", label: "Easypaisa number", type: "tel", optional: true, defaultValue: d?.easypaisa ?? "" },
            { name: "jazzcash", label: "JazzCash number", type: "tel", optional: true, defaultValue: d?.jazzcash ?? "" },
          ]}
        />
      ) : null}
    >
      {waiting.length ? (
        <ul className="divide-y divide-border">
          {waiting.map((claim) => (
            <li key={claim.id} className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0">
              <div>
                <p className="font-semibold"><bdi>{money(Number(claim.amount))}</bdi>{t(", ")}{t("Invoice {0}", [claim.invoice?.invoice_number])}</p>
                <p className="text-sm text-muted-foreground">{t(PAY_METHODS[claim.method])} <bdi>{claim.reference}</bdi>{t(", ")}<bdi>{t.date(formatDate(claim.paid_on))}</bdi></p>
              </div>
              <div className="flex gap-2">
                <ActionButton action={decideClaim.bind(null, claim.id, true)} label="Money received" variant="default" done="Payment recorded" />
                <ActionButton action={decideClaim.bind(null, claim.id, false)} label="Not received" variant="ghost" confirm={{ title: "Mark as not received?", description: "The client sees that you have not received this payment.", button: "Not received" }} />
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </Card>
  );
}
