"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { addDeadline } from "@/app/[locale]/(app)/immigration/actions";
import { OfficeForm, type Option } from "@/components/office/form-sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { countDeadline, isDay, isWeekend, rulesFor } from "@/lib/immigration/deadlines";
import { useT } from "#i18n";

/** Suggests the date from the law of the country. The lawyer confirms or changes it before it is saved. */
export function DeadlineSheet({ matterId, country, people, userId }: { matterId: string; country: string | null; people: Option[]; userId: string }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [key, setKey] = useState("");
  const [from, setFrom] = useState("");
  const rules = country ? rulesFor(country) : [];
  const rule = rules.find((item) => item.key === key);
  const due = rule && isDay(from) ? countDeadline(from, rule.add) : "";

  return (
    <Sheet open={open} onOpenChange={(next) => { setOpen(next); if (next) { setKey(""); setFrom(""); } }}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm"><Plus />{t("Add deadline")}</Button>
      </SheetTrigger>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>{t("Add deadline")}</SheetTitle>
        </SheetHeader>
        {rules.length ? (
          <div className="space-y-4 pb-4">
            <div className="space-y-1.5">
              <Label htmlFor="deadline-rule">{t("Count it for me")}</Label>
              <NativeSelect id="deadline-rule" value={key} onChange={(event) => setKey(event.target.value)}>
                <option value="">{t("No, I enter the date myself")}</option>
                {rules.map((item) => <option key={item.key} value={item.key}>{t(item.title)}</option>)}
              </NativeSelect>
            </div>
            {rule ? (
              <>
                <div className="space-y-1.5">
                  <Label htmlFor="deadline-from">{t(rule.from)}</Label>
                  <Input id="deadline-from" type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
                </div>
                <div className={rule.check ? "rounded-lg bg-warning-soft p-3 text-sm" : "rounded-lg bg-muted p-3 text-sm"}>
                  {rule.check ? <p className="font-semibold">{t("Check this one before you rely on it.")}</p> : null}
                  <p>{t(rule.note)}</p>
                  <a href={rule.source} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block font-medium text-primary underline">{rule.sourceName}</a>
                </div>
              </>
            ) : null}
          </div>
        ) : null}
        {!rule || due ? (
          <OfficeForm
            // A new suggestion starts the form again with that date.
            key={`${key}:${due}`}
            submit="Save"
            action={(values) => addDeadline(matterId, { ...values, rule: key, from })}
            onDone={() => setOpen(false)}
            fields={[
              { name: "title", label: "What has to be done", maxLength: 200, defaultValue: rule ? t(rule.title) : "" },
              { name: "due", label: rule ? "Last day (suggested, please confirm)" : "Last day", type: "date", defaultValue: due, hint: due && isWeekend(due) ? "This is a weekend. Act on the working day before it." : undefined },
              { name: "person", label: "Who does it?", type: "select", defaultValue: userId, options: people },
              { name: "note", label: "Note", type: "textarea", optional: true, maxLength: 1000 },
              { name: "share", label: "Show it to the client in their portal and remind them", type: "checkbox", optional: true },
            ]}
          />
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
