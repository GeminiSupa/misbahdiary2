"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { recordPayment } from "@/app/[locale]/(app)/cases/[id]/actions";
import { paymentSchema, type PaymentFormValues } from "@/lib/validation/payments";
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
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Loader2,
  DollarSign,
  Calendar,
  CreditCard,
  FileText,
  CheckCircle2,
  X,
} from "lucide-react";
import { pakistanDate } from "@/lib/time";
import { useFirmPlace } from "#firm-place";
import { useT } from "#i18n";

type PaymentFormProps = {
  matterId: string;
  currentTotal?: number;
  currentPaid?: number;
  onSuccess?: () => void;
  onCancel?: () => void;
};

export function PaymentForm({ matterId, currentTotal = 0, currentPaid = 0, onSuccess, onCancel }: PaymentFormProps) {
  const t = useT();
  const { inCurrency } = useFirmPlace();
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const pending = Math.max(currentTotal - currentPaid, 0);

  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      matterId,
      amount: pending > 0 ? pending : undefined,
      date: pakistanDate(),
      method: "",
      notes: "",
    },
  });

  const onSubmit = async (values: PaymentFormValues) => {
    setFormError(null);
    setIsSubmitting(true);

    const formData = new FormData();
    formData.append("matterId", values.matterId);
    formData.append("amount", values.amount.toString());
    formData.append("date", values.date);
    if (values.method) formData.append("method", values.method);
    if (values.notes) formData.append("notes", values.notes);

    const result = await recordPayment(formData);

    if (result.success) {
      form.reset({
        matterId,
        amount: undefined,
        date: pakistanDate(),
        method: "",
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
          form.setError(key as keyof PaymentFormValues, {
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
    <div className="space-y-6">
      {formError && (<Alert variant="destructive">
          <AlertTitle>{t("Unable to record payment")}</AlertTitle>
          <AlertDescription>{t.msg(formError)}</AlertDescription>
        </Alert>)}

      {/* Summary Card */}
      <div className="rounded-lg bg-muted p-4">
        <div className="grid gap-3 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">{t("Fee Total")}</span>
            <span className="font-semibold text-foreground">{inCurrency(t("PKR {0}", [currentTotal.toLocaleString()]))}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">{t("Already Paid")}</span>
            <span className="font-semibold text-success">{inCurrency(t("PKR {0}", [currentPaid.toLocaleString()]))}</span>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <span className="font-medium text-foreground">{t("Outstanding")}</span>
            <span className="text-lg font-bold text-warning">{inCurrency(t("PKR {0}", [pending.toLocaleString()]))}</span>
          </div>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Payment Details */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-border/40">
              <DollarSign className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold text-foreground">{t("Payment Details")}</h3>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      <DollarSign className="h-3.5 w-3.5" />
                      {inCurrency(t("Amount (PKR)"))}
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="number"
                        min={0}
                        step="0.01"
                        placeholder="0.00"
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                        className="h-10"
                      />
                    </FormControl>
                    <FormDescription className="text-xs">
                      {inCurrency(t("Outstanding balance: PKR {0}", [pending.toLocaleString()]))}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5" />
                      {t("Payment Date")}
                    </FormLabel>
                    <FormControl>
                      <Input {...field} type="date" className="h-10" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="method"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <CreditCard className="h-3.5 w-3.5" />
                    {t("Payment Method (Optional)")}
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder={t("e.g., Cash, Bank Transfer, Cheque, Credit Card")}
                      className="h-10"
                    />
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
                  <FormLabel className="flex items-center gap-2">
                    <FileText className="h-3.5 w-3.5" />
                    {t("Notes (Optional)")}
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      rows={3}
                      placeholder={t("Payment reference, transaction ID, or any additional notes...")}
                      className="resize-none"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <Separator />

          {/* Submit Buttons */}
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-2">
            {onCancel && (<Button
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={isSubmitting}
                className="w-full sm:w-auto"
              >
                <X className="h-4 w-4 shrink-0" />
                <span>{t("Cancel")}</span>
              </Button>)}
            <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
              {isSubmitting ? (<>
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                  <span>{t("Recording...")}</span>
                </>) : (<>
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{t("Record Payment")}</span>
                </>)}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}

