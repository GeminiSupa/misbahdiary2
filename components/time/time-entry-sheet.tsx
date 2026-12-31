"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { deleteTimeEntry, saveTimeEntry } from "@/app/[locale]/(app)/time/actions";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { timeAmount, timeEntrySchema } from "@/lib/validation/time-entry";
import { useFirmPlace } from "#firm-place";
import { useT } from "#i18n";

export type EditableTimeEntry = {
  id: string;
  date: string;
  minutes: number;
  description: string;
  billable: boolean;
  rate: number | null;
};

type Props = { matterId: string; today: string; defaultRate: number | null; entry?: EditableTimeEntry };

export function TimeEntrySheet(props: Props) {
  const t = useT();
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {props.entry ? (<Button variant="ghost" size="icon" aria-label={t("Edit time")}>
            <Pencil />
          </Button>) : (<Button variant="outline" size="sm" className="flex-1 sm:flex-none">
            <Plus />{" "}{t("Add time")}
          </Button>)}
      </SheetTrigger>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>{props.entry ? t("Edit time") : t("Add time")}</SheetTitle>
        </SheetHeader>
        <TimeEntryForm {...props} onDone={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}

function TimeEntryForm({ matterId, today, defaultRate, entry, onDone }: Props & { onDone: () => void }) {
  const t = useT();
  const { inCurrency } = useFirmPlace();
  const id = useId();
  const [hours, setHours] = useState(entry ? String(Math.floor(entry.minutes / 60)) : "");
  const [minutes, setMinutes] = useState(entry ? String(entry.minutes % 60) : "");
  const [billable, setBillable] = useState(entry?.billable ?? true);
  const [rate, setRate] = useState(String(entry?.rate ?? defaultRate ?? ""));
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();

  const total = Number(hours || 0) * 60 + Number(minutes || 0);
  const amount = billable && rate.trim() && total > 0 ? timeAmount(total, Number(rate)) : null;

  const run = (action: () => ReturnType<typeof saveTimeEntry>) =>
    startTransition(async () => {
      setFormError(null);
      const result = await action().catch(() => ({
        success: false,
        message: "Could not reach the server. Please try again.",
        fieldErrors: undefined,
      }));
      if (result.success) return onDone();
      setErrors(result.fieldErrors ?? {});
      setFormError(result.message ?? null);
    });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const values = {
      matterId,
      date: String(data.get("date")),
      minutes: total,
      description: String(data.get("description")),
      billable,
      rate: billable && rate.trim() ? Number(rate) : null,
    };
    const parsed = timeEntrySchema.safeParse(values);
    setErrors(parsed.success ? {} : parsed.error.flatten().fieldErrors);
    if (parsed.success) run(() => saveTimeEntry(values, entry?.id));
  }

  const error = (name: string) =>
    errors[name]?.[0] ? <p id={`${id}-${name}-error`} className="text-sm text-destructive">{t(errors[name]![0])}</p> : null;
  const describe = (name: string) => ({
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `${id}-${name}-error` : undefined,
  });

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor={`${id}-description`}>{t("What did you do?")}</Label>
        <Textarea
          id={`${id}-description`}
          name="description"
          rows={3}
          maxLength={300}
          defaultValue={entry?.description}
          placeholder={t("Drafted the written statement")}
          {...describe("description")}
        />
        <p className="text-sm text-muted-foreground">{t("Your client sees this if you put the time on an invoice.")}</p>
        {error("description")}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${id}-date`}>{t("Date")}</Label>
        <Input id={`${id}-date`} name="date" type="date" max={today} defaultValue={entry?.date ?? today} {...describe("date")} />
        {error("date")}
      </div>
      <div className="space-y-1.5">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor={`${id}-hours`}>{t("Hours")}</Label>
            <Input id={`${id}-hours`} type="number" inputMode="numeric" min={0} max={24} value={hours} onChange={(event) => setHours(event.target.value)} {...describe("minutes")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`${id}-minutes`}>{t("Minutes")}</Label>
            <Input id={`${id}-minutes`} type="number" inputMode="numeric" min={0} max={59} value={minutes} onChange={(event) => setMinutes(event.target.value)} {...describe("minutes")} />
          </div>
        </div>
        {error("minutes")}
      </div>
      <label className="flex min-h-11 items-center gap-3 text-sm font-medium">
        <input type="checkbox" checked={billable} onChange={(event) => setBillable(event.target.checked)} className="h-5 w-5 accent-primary" />
        {t("Charge the client for this time")}
      </label>
      {billable ? (<div className="space-y-1.5">
          <Label htmlFor={`${id}-rate`}>{inCurrency(t("Rate per hour (PKR)"))}</Label>
          <Input id={`${id}-rate`} type="number" inputMode="decimal" min={0} value={rate} onChange={(event) => setRate(event.target.value)} {...describe("rate")} />
          <p className="text-sm text-muted-foreground">
            {amount === null ? t("Time without a rate cannot go on an invoice.") : inCurrency(t("Amount: PKR {0}", [amount.toLocaleString("en-PK")]))}
          </p>
          {error("rate")}
        </div>) : null}
      {formError ? <p role="alert" className="text-sm text-destructive">{t.msg(formError)}</p> : null}
      <div className="flex flex-wrap justify-between gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" /> : null}{" "}{t("Save time")}
        </Button>
        {entry ? (<Button type="button" variant="ghost" className="text-destructive" disabled={pending} onClick={() => setConfirming(true)}>
            <Trash2 />{" "}{t("Delete")}
          </Button>) : null}
      </div>
      {entry ? (<ConfirmDialog
          open={confirming}
          onOpenChange={setConfirming}
          onConfirm={() => run(() => deleteTimeEntry(entry.id))}
          title={t("Delete this time?")}
          description={t("This cannot be undone.")}
          confirmText={t("Delete")}
          variant="destructive"
        />) : null}
    </form>
  );
}
