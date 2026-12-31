import { cn } from "@/lib/utils";
import { useFirmPlace } from "#firm-place";
import { useT } from "#i18n";

export type BillableTime = { id: string; label: string; amount: number; clientId: string | null; matterId: string | null };

/** Time that may go on this invoice: the chosen client's, narrowed to the chosen matter. Ticked time always stays visible. */
export function TimeEntryPicker({
  entries,
  clientId,
  matterId,
  value,
  onChange,
}: {
  entries: BillableTime[];
  clientId: string;
  matterId?: string;
  value: string[];
  onChange: (ids: string[]) => void;
}) {
  const t = useT();
  const { inCurrency } = useFirmPlace();
  const shown = entries.filter(
    (entry) => value.includes(entry.id) || (entry.clientId === clientId && (!matterId || entry.matterId === matterId)),
  );
  if (!clientId) return <p className="text-sm text-muted-foreground">{t("Choose a client to see their unbilled time.")}</p>;
  if (shown.length === 0) return <p className="text-sm text-muted-foreground">{t("No unbilled time for this client.")}</p>;

  return (
    <div className="grid max-h-60 gap-2 overflow-y-auto rounded-lg border bg-muted/30 p-3">
      {shown.map((entry) => {
        const checked = value.includes(entry.id);
        return (
          <label
            key={entry.id}
            className={cn(
              "flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border bg-background px-3 py-2 text-sm",
              checked ? "border-primary" : "border-border",
            )}
          >
            <input
              type="checkbox"
              checked={checked}
              onChange={(event) => onChange(event.target.checked ? [...value, entry.id] : value.filter((id) => id !== entry.id))}
              className="h-5 w-5 shrink-0 accent-primary"
            />
            <span className="min-w-0 flex-1 break-words">{t(entry.label)}</span>
            <span className="shrink-0 font-semibold">{inCurrency(t("PKR {0}", [entry.amount.toLocaleString("en-PK")]))}</span>
          </label>
        );
      })}
    </div>
  );
}
