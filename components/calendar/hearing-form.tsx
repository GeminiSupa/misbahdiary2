"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Resolver } from "react-hook-form";
import { scheduleHearing, type HearingFormValues } from "@/app/[locale]/(app)/calendar/actions";
import { hearingStatusOptions } from "@/lib/constants/hearings";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, Calendar, Clock, MapPin, FileText, CheckCircle2, Briefcase } from "lucide-react";
import { scheduleValidationSchema } from "@/lib/validation/hearings";
import { useT } from "#i18n";

type HearingFormProps = {
  matters: Array<{ id: string; label: string }>;
  onSuccess?: () => void;
};

export function HearingForm({ matters, onSuccess }: HearingFormProps) {
  const t = useT();
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<HearingFormValues>({
    resolver: zodResolver(scheduleValidationSchema) as Resolver<HearingFormValues>,
    defaultValues: {
      matterId: "",
      scheduledAt: "",
      durationMinutes: 30,
      location: "",
      status: "scheduled",
      notes: "",
    },
  });

  const onSubmit = async (values: HearingFormValues) => {
    setFormError(null);
    setIsSubmitting(true);

    const result = await scheduleHearing({
      ...values,
      scheduledAt: values.scheduledAt,
    });

    if (result.success) {
      form.reset({
        matterId: "",
        scheduledAt: "",
        durationMinutes: 30,
        location: "",
        status: "scheduled",
        notes: "",
      });
      router.refresh();
      onSuccess?.();
      setIsSubmitting(false);
      return;
    }

    if (result.fieldErrors) {
      Object.entries(result.fieldErrors).forEach(([key, messages]) => {
        const message = messages?.[0];
        if (message) {
          form.setError(key as keyof HearingFormValues, {
            type: "server",
            message,
          });
        }
      });
    }

    if (result.message) {
      setFormError(result.message);
    }

    setIsSubmitting(false);
  };

  return (
    <div className="space-y-4">
      {formError && (<Alert variant="destructive">
          <AlertTitle>{t("Unable to schedule hearing")}</AlertTitle>
          <AlertDescription>{t.msg(formError)}</AlertDescription>
        </Alert>)}

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {/* Basic Information */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 border-b border-border/40 pb-2">
              <Calendar className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold text-foreground">{t("Hearing Details")}</h3>
            </div>

            <FormField
              control={form.control}
              name="matterId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <Briefcase className="h-3.5 w-3.5" />
                    {t("Matter")}
                  </FormLabel>
                  <FormControl>
                    <NativeSelect {...field}>
                      <option value="">{t("Select matter")}</option>
                      {matters.map((item) => (
                        <option key={item.id} value={item.id}>
                          {t(item.label)}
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
                    <FormLabel className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5" />
                      {t("Date & Time")}
                    </FormLabel>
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
                    <FormLabel className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5" />
                      {t("Duration (minutes)")}
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="number"
                        min={5}
                        step={5}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                       
                      />
                    </FormControl>
                    <FormDescription className="text-xs">{t("Minimum 5 minutes, increments of 5")}</FormDescription>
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
                  <FormLabel className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5" />
                    {t("Court")}
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder={t("Court name or location")}
                     
                    />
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
          </div>

          <Separator className="my-1" />

          {/* Notes */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 border-b border-border/40 pb-2">
              <FileText className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold text-foreground">{t("Nature of Proceedings")}</h3>
            </div>

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("Nature of Proceedings")}</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      rows={4}
                      placeholder={t("Describe the nature of proceedings, prep checklist, evidence reminders...")}
                      className="resize-none"
                    />
                  </FormControl>
                  <FormDescription className="text-xs">
                    {t("Describe the type of hearing and any important preparation notes")}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <Separator className="my-1" />

          {/* Submit Button */}
          <div className="flex flex-col-reverse justify-end gap-2 pt-1 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              onClick={() => form.reset()}
              disabled={isSubmitting}
              className="w-full sm:w-auto h-11 sm:h-10"
            >
              <span>{t("Reset")}</span>
            </Button>
            <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto h-11 sm:h-10 text-base sm:text-sm">
              {isSubmitting ? (<>
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                  <span>{t("Scheduling...")}</span>
                </>) : (<>
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{t("Schedule Hearing")}</span>
                </>)}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
