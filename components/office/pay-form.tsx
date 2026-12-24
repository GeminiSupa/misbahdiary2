"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { paySalaries } from "@/app/[locale]/(app)/payroll/actions";
import type { Option } from "@/components/office/form-sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { useToast } from "@/hooks/use-toast";
import { pkr } from "@/lib/money";
import { useT } from "#i18n";

export type Payee = { id: string; name: string; pay: number; taken: number };

/** One month's salaries. Fixed pay comes from each person's record; bonus and deduction are for this month only. */
export function PayForm({ month, people, accounts, account, today }: { month: string; people: Payee[]; accounts: Option[]; account?: string; today: string }) {
  const t = useT();
  const { toast } = useToast();
  const [rows, setRows] = useState(() => Object.fromEntries(people.map((p) => [p.id, { on: true, bonus: "", deduction: "" }])));
  const [from, setFrom] = useState(account ?? accounts[0]?.value ?? "");
  const [date, setDate] = useState(today);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const net = (p: Payee) => p.pay - p.taken + Number(rows[p.id].bonus || 0) - Number(rows[p.id].deduction || 0);
  const chosen = people.filter((p) => rows[p.id].on);
  const change = (id: string, patch: Partial<(typeof rows)[string]>) => setRows((now) => ({ ...now, [id]: { ...now[id], ...patch } }));

  const pay = () => startTransition(async () => {
    setError(null);
    const result = await paySalaries(month, date, from, chosen.map((p) => ({ employee: p.id, bonus: rows[p.id].bonus, deduction: rows[p.id].deduction })))
      .catch(() => ({ success: false, message: "Could not reach the server. Please try again." }));
    if (!result.success) return setError(result.message ?? "Could not save. Please try again.");
    toast({ title: "Salaries saved", variant: "success" });
  });

  return (
    <div className="space-y-4">
      <ul className="divide-y divide-border">
        {people.map((p) => (
          <li key={p.id} className="space-y-2 py-3 first:pt-0">
            <label className="flex min-h-11 items-center gap-3">
              <input type="checkbox" checked={rows[p.id].on} onChange={(event) => change(p.id, { on: event.target.checked })} className="h-5 w-5 shrink-0 accent-primary" />
              <span className="min-w-0 flex-1 break-words font-semibold">{p.name}</span>
              <span className={net(p) < 0 ? "font-semibold tabular-nums text-destructive" : "font-semibold tabular-nums"}><bdi>{pkr(net(p))}</bdi></span>
            </label>
            {rows[p.id].on ? (
              <div className="grid grid-cols-2 gap-2 ps-8 sm:max-w-md">
                <Input type="number" min="0" inputMode="decimal" aria-label={t("Bonus for {0}", [p.name])} placeholder={t("Bonus")} value={rows[p.id].bonus} onChange={(event) => change(p.id, { bonus: event.target.value })} />
                <Input type="number" min="0" inputMode="decimal" aria-label={t("Deduction for {0}", [p.name])} placeholder={t("Deduction")} value={rows[p.id].deduction} onChange={(event) => change(p.id, { deduction: event.target.value })} />
              </div>
            ) : null}
          </li>
        ))}
      </ul>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5"><Label htmlFor="pay-from">{t("Paid from")}</Label><NativeSelect id="pay-from" value={from} onChange={(event) => setFrom(event.target.value)}>{accounts.map((a) => <option key={a.value} value={a.value}>{t(a.label)}</option>)}</NativeSelect></div>
        <div className="space-y-1.5"><Label htmlFor="pay-date">{t("Paid on")}</Label><Input id="pay-date" type="date" max={today} value={date} onChange={(event) => setDate(event.target.value)} /></div>
      </div>
      <p className="text-sm text-muted-foreground">{t("This records the payment. You send the money yourself from your bank or in cash.")}</p>
      {error ? <p role="alert" className="text-sm text-destructive">{t.msg(error)}</p> : null}
      <Button onClick={pay} disabled={pending || !chosen.length || chosen.some((p) => net(p) < 0)} className="w-full sm:w-auto">
        {pending ? <Loader2 className="animate-spin" /> : null}{t("Record {0} paid", [pkr(chosen.reduce((sum, p) => sum + net(p), 0))])}
      </Button>
    </div>
  );
}
