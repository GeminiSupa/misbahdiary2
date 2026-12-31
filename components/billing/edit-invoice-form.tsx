"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch, type Resolver } from "react-hook-form";
import { updateInvoice, type InvoiceFormValues } from "@/app/[locale]/(app)/billing/actions";
import { invoiceStatusOptions } from "@/lib/constants/invoices";
import { invoiceFormSchema } from "@/lib/validation/invoices";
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
import { TimeEntryPicker, type BillableTime } from "@/components/billing/time-entry-picker";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";
import { pakistanDate } from "@/lib/time";
import { useFirmPlace } from "#firm-place";
import { useT } from "#i18n";

type EditInvoiceFormProps = {
  invoiceId: string;
  invoice: InvoiceFormValues & { id: string };
  clients: Array<{ id: string; label: string }>;
  matters: Array<{ id: string; label: string }>;
  unbilledTimeEntries: BillableTime[];
  linkedTimeEntries?: BillableTime[];
  onSuccess?: () => void;
};

export function EditInvoiceForm({ invoiceId, invoice, clients, matters, unbilledTimeEntries, linkedTimeEntries = [], onSuccess }: EditInvoiceFormProps) {
  const t = useT();
  const { inCurrency } = useFirmPlace();
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const allTimeEntries = [...linkedTimeEntries, ...unbilledTimeEntries.filter((e) => !linkedTimeEntries.some((l) => l.id === e.id))];
  const defaultTimeEntryIds = linkedTimeEntries.map((e) => e.id);
  const timeEntryAmountMap = new Map(allTimeEntries.map((entry) => [entry.id, entry.amount]));

  const form = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceFormSchema) as Resolver<InvoiceFormValues>,
    defaultValues: {
      invoiceNumber: invoice.invoiceNumber || "",
      clientId: invoice.clientId || "",
      matterId: invoice.matterId || "",
      status: invoice.status || "draft",
      issueDate: invoice.issueDate || pakistanDate(),
      dueDate: invoice.dueDate || "",
      // The stored subtotal already includes linked time entries, which are added back below and on save.
      subtotal: Math.max((invoice.subtotal || 0) - linkedTimeEntries.reduce((sum, entry) => sum + entry.amount, 0), 0),
      taxAmount: invoice.taxAmount || 0,
      discountAmount: invoice.discountAmount || 0,
      notes: invoice.notes || "",
      timeEntryIds: invoice.timeEntryIds ?? defaultTimeEntryIds,
    },
  });

  const [watchedSubtotal = 0, watchedTax = 0, watchedDiscount = 0] = useWatch({
    control: form.control,
    name: ["subtotal", "taxAmount", "discountAmount"],
  });
  const [watchedClientId, watchedMatterId] = useWatch({ control: form.control, name: ["clientId", "matterId"] });
  const watchedTimeEntryIds = useWatch({
    control: form.control,
    name: "timeEntryIds",
  }) ?? [];

  const timeEntryTotal = watchedTimeEntryIds.reduce((sum, entryId) => {
    const amount = timeEntryAmountMap.get(entryId) ?? 0;
    return sum + Number(amount);
  }, 0);

  const subtotal = Number(watchedSubtotal ?? 0);
  const tax = Number(watchedTax ?? 0);
  const discount = Number(watchedDiscount ?? 0);
  const combinedSubtotal = subtotal + timeEntryTotal;
  const totalAmount = Math.max(combinedSubtotal + tax - discount, 0);

  const onSubmit = async (values: InvoiceFormValues) => {
    setFormError(null);
    setIsSubmitting(true);

    const result = await updateInvoice(invoiceId, values);

    if (result.success) {
      router.refresh();
      onSuccess?.();
      setIsSubmitting(false);
      return;
    }

    if (result.fieldErrors) {
      Object.entries(result.fieldErrors).forEach(([key, messages]) => {
        const message = messages?.[0];
        if (message) {
          form.setError(key as keyof InvoiceFormValues, {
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
          <AlertTitle>{t("Unable to update invoice")}</AlertTitle>
          <AlertDescription>{t.msg(formError)}</AlertDescription>
        </Alert>)}

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-4">
            <h3 className="font-semibold">{t("Invoice")}</h3>

            <FormField
              control={form.control}
              name="invoiceNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t("Invoice number")}
                  </FormLabel>
                  <FormControl>
                    <Input {...field} placeholder={t("INV-2025-001")} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="clientId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {t("Client")}
                    </FormLabel>
                    <FormControl>
                      <NativeSelect {...field}>
                        <option value="">{t("Select client")}</option>
                        {clients.map((client) => (
                          <option key={client.id} value={client.id}>
                            {t(client.label)}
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
                name="matterId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {t("Matter (optional)")}
                    </FormLabel>
                    <FormControl>
                      <NativeSelect {...field}>
                        <option value="">{t("No matter")}</option>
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
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <FormField
                control={form.control}
                name="issueDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {t("Issue date")}
                    </FormLabel>
                    <FormControl>
                      <Input {...field} type="date" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="dueDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {t("Due date")}
                    </FormLabel>
                    <FormControl>
                      <Input {...field} type="date" />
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
                        {invoiceStatusOptions.map((option) => (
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
          </div>

          <Separator />

          <div className="space-y-4">
            <h3 className="font-semibold">{t("Amounts")}</h3>

            <div className="grid gap-4 md:grid-cols-3">
              <FormField
                control={form.control}
                name="subtotal"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{inCurrency(t("Fixed fee (PKR)"))}</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step="0.01"
                        onChange={(e) => field.onChange(Number(e.target.value))}
                       
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="taxAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{inCurrency(t("Tax (PKR)"))}</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step="0.01"
                        onChange={(e) => field.onChange(Number(e.target.value))}
                       
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="discountAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{inCurrency(t("Discount (PKR)"))}</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step="0.01"
                        onChange={(e) => field.onChange(Number(e.target.value))}
                       
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="rounded-lg bg-muted p-4 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  {t("Time Entries")}
                </span>
                <span className="font-semibold">
                  {inCurrency(t("PKR {0}", [timeEntryTotal.toLocaleString()]))}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{t("Fixed fee")}</span>
                <span className="font-semibold">
                  {inCurrency(t("PKR {0}", [subtotal.toLocaleString()]))}
                </span>
              </div>
              <Separator />
              <div className="flex items-center justify-between text-base font-bold text-foreground">
                <span>{t("Total")}</span>
                <span className="text-lg">{inCurrency(t("PKR {0}", [totalAmount.toLocaleString()]))}</span>
              </div>
            </div>
          </div>

          {allTimeEntries.length > 0 && (<>
              <Separator />
              <div className="space-y-4">
                <h3 className="font-semibold">{t("Time worked")}</h3>
                <FormField
                  control={form.control}
                  name="timeEntryIds"
                  render={({ field }) => (
                    <FormItem>
                      
                      <TimeEntryPicker
                        entries={allTimeEntries}
                        clientId={watchedClientId}
                        matterId={watchedMatterId}
                        value={field.value ?? []}
                        onChange={field.onChange}
                      />
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </>)}

          <Separator />

          <div className="space-y-4">
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("Notes")}</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      rows={3}
                      placeholder={t("Payment instructions, retainer adjustments, or case references...")}
                      className="resize-none"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <Separator />

          <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => form.reset()}
              disabled={isSubmitting}
              className="w-full sm:w-auto"
            >
              <span>{t("Reset")}</span>
            </Button>
            <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
              {isSubmitting ? (<>
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                  <span>{t("Updating…")}</span>
                </>) : (<>
                  <span>{t("Save changes")}</span>
                </>)}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
