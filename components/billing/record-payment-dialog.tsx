"use client";

import { useState, useTransition } from "react";
import { Banknote, Loader2 } from "lucide-react";
import { recordInvoicePayment } from "@/app/[locale]/(app)/billing/actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useFirmPlace } from "#firm-place";
import { useT } from "#i18n";

export function RecordPaymentDialog({
  invoiceId,
  invoiceNumber,
  outstanding,
}: {
  invoiceId: string;
  invoiceNumber: string;
  outstanding: number;
}) {
  const t = useT();
  const { money, inCurrency } = useFirmPlace();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(String(outstanding));
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const onOpenChange = (next: boolean) => {
    if (next) {
      setAmount(String(outstanding));
      setError(null);
    }
    setOpen(next);
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) return setError("Enter an amount greater than zero.");
    if (value > outstanding) return setError(`Only ${money(outstanding)} is outstanding.`);
    setError(null);
    startTransition(async () => {
      try {
        const result = await recordInvoicePayment(invoiceId, value);
        if (!result.success) return setError(result.message ?? "The payment was not saved. Please try again.");
        setOpen(false);
        toast({
          title: value === outstanding ? "Invoice fully paid" : "Part payment saved",
          description: `${money(value)} recorded for ${invoiceNumber}.`,
          variant: "success",
        });
      } catch {
        setError("Check your connection and try again.");
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant="secondary" size="sm" className="flex-1 sm:flex-none">
          <Banknote className="h-4 w-4" />
          {t("Record payment")}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("Record payment")}</DialogTitle>
          <DialogDescription>
            {t("{0} is outstanding on {1}. The client is told when you save.", [money(outstanding), invoiceNumber])}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor={`payment-${invoiceId}`}>{inCurrency(t("Amount received (PKR)"))}</Label>
            <Input
              id={`payment-${invoiceId}`}
              type="number"
              inputMode="decimal"
              min={0}
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              aria-invalid={Boolean(error)}
            />
            {error ? (<p role="alert" className="text-sm text-destructive">
                {t.msg(error)}
              </p>) : null}
          </div>
          <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {t("Save payment")}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
