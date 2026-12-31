import { NewPaymentSheet } from "@/components/cases/new-payment-sheet";
import { FeeTotalSheet } from "@/components/cases/fee-total-sheet";
import { formatDate } from "@/lib/time";
import { cn } from "@/lib/utils";
import { useFirmPlace } from "#firm-place";
import { useT } from "#i18n";

export type MatterFinance = {
  fee_total: number | null;
  fee_paid: number | null;
  fee_pending: number | null;
  payment_history: unknown;
  updated_at: string;
};

type PaymentHistoryEntry = {
  date?: string;
  amount?: number;
  method?: string;
  notes?: string;
};

export function MatterFinanceCard({ finance, matterId }: { finance: MatterFinance | null; matterId: string }) {
  const t = useT();
  const { money } = useFirmPlace();
  const total = Number(finance?.fee_total ?? 0);
  const paid = Number(finance?.fee_paid ?? 0);
  const pending = Math.max(total - paid, 0);
  const history = normaliseHistory(finance?.payment_history);

  return (
    <section className="sap-card">
      <div className="sap-card-body md:p-5">
        <h2 className="text-base font-semibold sm:text-lg">{t("Fees")}</h2>
        {total > 0 ? (<div>
            <p className="text-sm text-muted-foreground">{t("Still to receive")}</p>
            <p className={cn("text-2xl font-bold tabular-nums", pending === 0 && "text-success")}>
              {pending === 0 ? t("Fully paid") : money(pending)}
            </p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-secondary" aria-hidden>
              <div className="h-full rounded-full bg-success" style={{ width: `${Math.min((paid / total) * 100, 100)}%` }} />
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              {t("{0} received of {1}", [money(paid), money(total)])}
            </p>
          </div>) : (<p className="text-sm text-muted-foreground">{t("Set the total fee first, then record payments against it.")}</p>)}
        <div className="flex flex-wrap gap-2">
          {total > 0 ? <NewPaymentSheet matterId={matterId} currentTotal={total} currentPaid={paid} /> : null}
          <FeeTotalSheet matterId={matterId} currentTotal={total} currentPaid={paid} />
        </div>
        {history.length > 0 ? (<ul className="divide-y divide-border border-t border-border">
            {history.map((entry, index) => (
              <li key={`${entry.date}-${index}`} className="py-3 last:pb-0">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-semibold tabular-nums">{money(Number(entry.amount ?? 0))}</span>
                  <span className="shrink-0 text-sm text-muted-foreground">
                    {entry.date ? t.date(formatDate(entry.date)) : t("No date")}
                  </span>
                </div>
                {entry.method || entry.notes ? (<p className="break-words text-sm text-muted-foreground">
                    {[t(entry.method), entry.notes].filter(Boolean).join(" · ")}
                  </p>) : null}
              </li>
            ))}
          </ul>) : null}
      </div>
    </section>
  );
}

function normaliseHistory(history: unknown): PaymentHistoryEntry[] {
  if (!Array.isArray(history)) return [];
  return history
    .map((entry) => (typeof entry === "object" && entry !== null ? entry : null))
    .filter((entry): entry is Record<string, unknown> => entry !== null)
    .map((entry) => ({
      date: typeof entry.date === "string" ? entry.date : undefined,
      amount: typeof entry.amount === "number" ? entry.amount : Number(entry.amount ?? 0),
      method: typeof entry.method === "string" ? entry.method : undefined,
      notes: typeof entry.notes === "string" ? entry.notes : undefined,
    }));
}
