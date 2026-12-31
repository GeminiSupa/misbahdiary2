"use client";

import { useState, useTransition } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { updateHearing, type HearingUpdateValues } from "@/app/[locale]/(app)/calendar/actions";
import { hearingStatusOptions } from "@/lib/constants/hearings";
import { updateSchema } from "@/lib/validation/hearings";
import { useToast } from "@/hooks/use-toast";
import { toZoneInput } from "@/lib/time";
import { CalendarClock, Loader2 } from "lucide-react";
import { useFirmPlace } from "#firm-place";
import { useT } from "#i18n";

type HearingEditDialogProps = {
  hearing: {
    id: string;
    matterId: string;
    scheduledAt: string;
    durationMinutes: number | null;
    location: string | null;
    status: string;
    notes: string | null;
  };
  matters: Array<{ id: string; label: string }>;
};

export function HearingEditDialog({ hearing, matters }: HearingEditDialogProps) {
  const t = useT();
  const { zone } = useFirmPlace();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const savedValues = (): HearingUpdateValues => ({
      hearingId: hearing.id,
      matterId: hearing.matterId,
      scheduledAt: toZoneInput(hearing.scheduledAt, zone),
      durationMinutes: hearing.durationMinutes ?? 30,
      location: hearing.location ?? "",
      status: hearing.status as HearingUpdateValues["status"],
      notes: hearing.notes ?? "",
  });

  const form = useForm<HearingUpdateValues>({
    resolver: zodResolver(updateSchema) as Resolver<HearingUpdateValues>,
    defaultValues: savedValues(),
  });

  const onOpenChange = (next: boolean) => {
    if (next) {
      form.reset(savedValues());
      setFormError(null);
    }
    setOpen(next);
  };

  const onSubmit = (values: HearingUpdateValues) => {
    setFormError(null);
    startTransition(async () => {
      try {
        const result = await updateHearing(values);
        if (result.success) {
          setOpen(false);
          toast({ title: "Hearing updated", variant: "success" });
          return;
        }
        const fields = Object.entries(result.fieldErrors ?? {});
        for (const [key, messages] of fields) {
          if (messages?.[0]) form.setError(key as keyof HearingUpdateValues, { type: "server", message: messages[0] });
        }
        if (result.message || fields.length === 0) setFormError(result.message ?? "Please try again.");
      } catch {
        setFormError("Check your connection and try again.");
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="flex-1 sm:flex-none">
          <CalendarClock className="h-4 w-4" />
          {t("Reschedule")}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("Update hearing")}</DialogTitle>
          <DialogDescription>
            {t("The client and your team are told about the change.")}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="matterId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("Matter")}</FormLabel>
                  <FormControl>
                    <NativeSelect {...field}>
                      {matters.map((matter) => (
                        <option key={matter.id} value={matter.id}>
                          {t(matter.label)}
                        </option>
                      ))}
                    </NativeSelect>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="scheduledAt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("Date & time")}</FormLabel>
                    <FormControl>
                      <Input {...field} type="datetime-local" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="durationMinutes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("Duration (minutes)")}</FormLabel>
                    <FormControl>
                      <Input {...field} type="number" min={5} step={5} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("Court")}</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder={t("Court name or location")} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("Status")}</FormLabel>
                  <FormControl>
                    <NativeSelect {...field}>
                      {hearingStatusOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {t(option.label)}
                        </option>
                      ))}
                    </NativeSelect>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("Nature of Proceedings")}</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      rows={3}
                      placeholder={t("Describe the nature of proceedings, guidance or preparation notes...")}
                      className="resize-none"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {formError ? (<p role="alert" className="text-sm text-destructive">
                {t.msg(formError)}
              </p>) : null}
            <Button type="submit" disabled={isPending} className="w-full">
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {isPending ? t("Saving…") : t("Save changes")}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

