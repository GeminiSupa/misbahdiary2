"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Loader2, Plus } from "lucide-react";
import { addJournal } from "@/app/[locale]/(app)/accounts/actions";
import type { Option } from "@/components/office/form-sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { pkr } from "@/lib/money";
import { useT } from "#i18n";

const EMPTY = { account: "", debit: "", credit: "" };

/** For an accountant: any number of lines, debits equal to credits. */
export function JournalSheet({ accounts, offices, today }: { accounts: Option[]; offices: Option[]; today: string }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState([EMPTY, EMPTY]);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const debit = lines.reduce((sum, line) => sum + Number(line.debit || 0), 0);
  const credit = lines.reduce((sum, line) => sum + Number(line.credit || 0), 0);
  const change = (index: number, patch: Partial<typeof EMPTY>) => setLines((now) => now.map((line, i) => (i === index ? { ...line, ...patch } : line)));

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(async () => {
      setError(null);
      const result = await addJournal({ date: String(data.get("date")), description: String(data.get("description")), office: String(data.get("office") ?? ""), lines })
        .catch(() => ({ success: false, message: "Could not reach the server. Please try again." }));
      if (!result.success) return setError(result.message ?? "Could not save. Please try again.");
      setLines([EMPTY, EMPTY]);
      setOpen(false);
    });
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild><Button variant="outline">{t("Journal entry")}</Button></SheetTrigger>
      <SheetContent side="right">
        <SheetHeader><SheetTitle>{t("Journal entry")}</SheetTitle></SheetHeader>
        <form onSubmit={save} className="space-y-4">
          <div className="space-y-1.5"><Label htmlFor="journal-date">{t("Date")}</Label><Input id="journal-date" name="date" type="date" required max={today} defaultValue={today} /></div>
          <div className="space-y-1.5"><Label htmlFor="journal-text">{t("Description")}</Label><Input id="journal-text" name="description" required maxLength={300} /></div>
          {offices.length ? (
            <div className="space-y-1.5">
              <Label htmlFor="journal-office">{t("Office")}</Label>
              <NativeSelect id="journal-office" name="office"><option value="">{t("Main office")}</option>{offices.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</NativeSelect>
            </div>
          ) : null}
          {lines.map((line, index) => (
            <fieldset key={index} className="space-y-2 rounded-lg border border-border p-3">
              <legend className="px-1 text-sm font-medium">{t("Line {0}", [index + 1])}</legend>
              <NativeSelect aria-label={t("Account")} value={line.account} onChange={(event) => change(index, { account: event.target.value })}>
                <option value="">{t("Choose an account")}</option>
                {accounts.map((account) => <option key={account.value} value={account.value}>{t(account.label)}</option>)}
              </NativeSelect>
              <div className="grid grid-cols-2 gap-2">
                <Input type="number" min="0" step="0.01" inputMode="decimal" aria-label={t("Debit")} placeholder={t("Debit")} value={line.debit} onChange={(event) => change(index, { debit: event.target.value, credit: "" })} />
                <Input type="number" min="0" step="0.01" inputMode="decimal" aria-label={t("Credit")} placeholder={t("Credit")} value={line.credit} onChange={(event) => change(index, { credit: event.target.value, debit: "" })} />
              </div>
            </fieldset>
          ))}
          <Button type="button" variant="ghost" size="sm" onClick={() => setLines((now) => [...now, EMPTY])}><Plus />{t("Add line")}</Button>
          <p className="text-sm text-muted-foreground" aria-live="polite">{t("Debits {0}, credits {1}.", [pkr(debit), pkr(credit)])}</p>
          {error ? <p role="alert" className="text-sm text-destructive">{t.msg(error)}</p> : null}
          <Button type="submit" disabled={pending || debit <= 0 || Math.abs(debit - credit) > 0.004}>{pending ? <Loader2 className="animate-spin" /> : null}{t("Save entry")}</Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}
