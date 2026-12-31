"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { updateNotificationPreferences } from "@/app/[locale]/(app)/settings/actions";
import { DeviceAlertsCard } from "@/components/notifications/device-alerts";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { REMINDER_HOURS, notificationPreferencesSchema, type NotificationPreferencesSchema } from "@/lib/validation/settings";
import { useT } from "#i18n";

type Toggle = Exclude<keyof NotificationPreferencesSchema, "reminderHours">;
const TOGGLES: [name: Toggle, label: string, text: string][] = [
  ["hearingReminders", "Hearing reminders", "Hearings, interviews and other appointments on your cases."],
  ["deadlineReminders", "Deadline and task reminders", "Legal deadlines on your cases, and tasks given to you."],
  ["messageAlerts", "Messages", "When a client or someone from your public listing writes to you."],
  ["invoiceReminders", "Invoice reminders", "When an invoice is issued, paid or due soon."],
  ["announcementUpdates", "Product updates", "News about new features."],
];
const TIMES: Record<(typeof REMINDER_HOURS)[number], string> = {
  336: "Two weeks before", 168: "One week before", 72: "Three days before", 24: "One day before", 2: "Two hours before",
};

export function NotificationSettingsForm({ initialValues }: { initialValues: NotificationPreferencesSchema }) {
  const t = useT();
  const { toast } = useToast();
  const [values, setValues] = useState(initialValues);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const save = (event: FormEvent) => {
    event.preventDefault();
    const parsed = notificationPreferencesSchema.safeParse(values);
    if (!parsed.success) return setError(parsed.error.issues[0].message);
    setError(null);
    startTransition(async () => {
      const result = await updateNotificationPreferences(parsed.data).catch(() => ({ success: false, message: "Could not reach the server. Please try again." }));
      if (result.success) toast({ title: "Preferences updated", variant: "success" });
      else setError(result.message ?? "Could not save. Please try again.");
    });
  };

  const box = "mt-0.5 h-5 w-5 shrink-0 accent-primary";
  return (
    <div className="space-y-4">
      <DeviceAlertsCard />
      <form onSubmit={save} className="space-y-5 rounded-xl border border-border bg-card p-4 shadow-sm sm:p-6">
        <div>
          <h2 className="text-base font-semibold sm:text-lg">{t("What to tell you about")}</h2>
          <div className="mt-2 divide-y divide-border">
            {TOGGLES.map(([name, label, text]) => (
              <label key={name} className="flex cursor-pointer items-start gap-3 py-3">
                <input type="checkbox" className={box} checked={values[name]} onChange={(event) => setValues({ ...values, [name]: event.target.checked })} />
                <span>
                  <span className="block text-sm font-medium">{t(label)}</span>
                  <span className="block text-sm text-muted-foreground">{t(text)}</span>
                </span>
              </label>
            ))}
          </div>
        </div>
        <fieldset>
          <legend className="text-sm font-medium">{t("When to remind you about hearings and deadlines")}</legend>
          <div className="mt-2 grid gap-x-4 sm:grid-cols-2">
            {REMINDER_HOURS.map((hours) => (
              <label key={hours} className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  className="h-5 w-5 shrink-0 accent-primary"
                  checked={values.reminderHours.includes(hours)}
                  onChange={(event) => setValues({ ...values, reminderHours: REMINDER_HOURS.filter((h) => (h === hours ? event.target.checked : values.reminderHours.includes(h))) })}
                />
                {t(TIMES[hours])}
              </label>
            ))}
          </div>
        </fieldset>
        {error ? <p role="alert" className="text-sm text-destructive">{t.msg(error)}</p> : null}
        <Button type="submit" disabled={pending} className="w-full sm:w-auto">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}{t("Save preferences")}
        </Button>
      </form>
    </div>
  );
}
