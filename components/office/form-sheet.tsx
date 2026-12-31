"use client";

import { useId, useState, useTransition, type FormEvent, type ComponentProps, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "#i18n";

export type Option = { value: string; label: string; group?: string };
export type Field = {
  name: string;
  label: string;
  type?: "text" | "money" | "number" | "date" | "month" | "select" | "textarea" | "checkbox" | "checks" | "email" | "tel" | "datetime-local";
  hint?: string;
  placeholder?: string;
  /** For "checks" the value is the chosen ones, joined with "|". */
  options?: Option[];
  optional?: boolean;
  defaultValue?: string;
  max?: string;
  min?: string;
  maxLength?: number;
  rows?: number;
  /** Shown only while another field has one of these values. */
  when?: { field: string; is: string[] };
};
type Result = { success: boolean; message?: string };

/** A button that opens a short form. The server checks everything again. */
export function FormSheet({
  trigger, icon, title, intro, fields, action, submit = "Save", variant = "outline", size, children,
}: {
  trigger: string;
  icon?: ReactNode;
  title: string;
  intro?: string;
  fields: Field[];
  action: (values: Record<string, string>) => Promise<Result>;
  submit?: string;
  variant?: ComponentProps<typeof Button>["variant"];
  size?: ComponentProps<typeof Button>["size"];
  children?: ReactNode;
}) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [times, setTimes] = useState(0); // a reopened form starts clean
  return (
    <Sheet open={open} onOpenChange={(next) => { setOpen(next); if (next) setTimes(times + 1); }}>
      <SheetTrigger asChild>
        <Button variant={variant} size={size}>{icon}{t(trigger)}</Button>
      </SheetTrigger>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>{t(title)}</SheetTitle>
        </SheetHeader>
        {intro ? <p className="text-sm text-muted-foreground">{t(intro)}</p> : null}
        {children}
        <OfficeForm key={times} fields={fields} action={action} submit={submit} onDone={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}

export function OfficeForm({ fields, action, submit, onDone }: {
  fields: Field[];
  action: (values: Record<string, string>) => Promise<Result>;
  submit: string;
  onDone?: () => void;
}) {
  const t = useT();
  const id = useId();
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map((field) => [field.name, field.defaultValue ?? (field.type === "select" && !field.optional ? field.options?.[0]?.value ?? "" : "")])));
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const shown = fields.filter((field) => !field.when || field.when.is.includes(values[field.when.field]));

  const save = (event: FormEvent) => {
    event.preventDefault();
    startTransition(async () => {
      setError(null);
      const sent = Object.fromEntries(shown.map((field) => [field.name, values[field.name] ?? ""]));
      const result = await action(sent).catch(() => ({ success: false, message: "Could not reach the server. Please try again." }));
      if (result.success) onDone?.();
      else setError(result.message ?? "Could not save. Please try again.");
    });
  };

  return (
    <form onSubmit={save} className="space-y-4">
      {shown.map((field) => {
        const fieldId = `${id}-${field.name}`;
        const change = (value: string) => setValues((now) => ({ ...now, [field.name]: value }));
        const common = {
          id: fieldId,
          required: !field.optional,
          value: values[field.name] ?? "",
          "aria-describedby": field.hint ? `${fieldId}-hint` : undefined,
        };
        if (field.type === "checkbox") {
          return (
            <label key={field.name} className="flex min-h-11 items-start gap-3 text-sm font-medium">
              <input type="checkbox" required={!field.optional} checked={values[field.name] === "yes"} onChange={(event) => change(event.target.checked ? "yes" : "")} className="mt-0.5 h-5 w-5 shrink-0 accent-primary" />
              {t(field.label)}
            </label>
          );
        }
        if (field.type === "checks") {
          const chosen = (values[field.name] ?? "").split("|").filter(Boolean);
          return (
            <fieldset key={field.name}>
              <legend className="text-sm font-medium">{t(field.label)}</legend>
              {field.options!.map((option) => (
                <label key={option.value} className="flex min-h-10 cursor-pointer items-center gap-3 text-sm">
                  <input type="checkbox" className="h-5 w-5 shrink-0 accent-primary" checked={chosen.includes(option.value)} onChange={(event) => change((event.target.checked ? [...chosen, option.value] : chosen.filter((value) => value !== option.value)).join("|"))} />
                  {t(option.label)}
                </label>
              ))}
            </fieldset>
          );
        }
        return (
          <div key={field.name} className="space-y-1.5">
            <Label htmlFor={fieldId}>{t(field.label)}{field.optional ? <span className="font-normal text-muted-foreground"> {t("(optional)")}</span> : null}</Label>
            {field.type === "select" ? (
              <NativeSelect {...common} onChange={(event) => change(event.target.value)}>
                {field.optional ? <option value="">{t(field.placeholder ?? "None")}</option> : null}
                {[...new Set(field.options?.map((option) => option.group))].map((group) => {
                  const items = field.options!.filter((option) => option.group === group).map((option) => <option key={option.value} value={option.value}>{t(option.label)}</option>);
                  return group ? <optgroup key={group} label={t(group)}>{items}</optgroup> : items;
                })}
              </NativeSelect>
            ) : field.type === "textarea" ? (
              <Textarea {...common} rows={field.rows ?? 3} maxLength={field.maxLength} placeholder={t(field.placeholder)} onChange={(event) => change(event.target.value)} />
            ) : (
              <Input
                {...common}
                type={field.type === "money" ? "number" : field.type ?? "text"}
                inputMode={field.type === "money" ? "decimal" : undefined}
                step={field.type === "money" ? "0.01" : undefined}
                min={field.min ?? (field.type === "money" ? "0" : undefined)}
                max={field.max}
                maxLength={field.maxLength}
                placeholder={t(field.placeholder)}
                onChange={(event) => change(event.target.value)}
              />
            )}
            {field.hint ? <p id={`${fieldId}-hint`} className="text-sm text-muted-foreground">{t(field.hint)}</p> : null}
          </div>
        );
      })}
      {error ? <p role="alert" className="text-sm text-destructive">{t.msg(error)}</p> : null}
      <Button type="submit" disabled={pending} className="w-full sm:w-auto">
        {pending ? <Loader2 className="animate-spin" /> : null}{t(submit)}
      </Button>
    </form>
  );
}
