"use client";

import { useState, useTransition } from "react";
import { Link2, Loader2 } from "lucide-react";
import { getPaymentLink } from "@/app/[locale]/(app)/billing/payment-actions";
import { CopyButton } from "@/components/office/copy-button";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useT } from "#i18n";

export function PaymentLinkButton({ invoiceId, invoiceNumber }: { invoiceId: string; invoiceNumber: string }) {
  const t = useT();
  const { toast } = useToast();
  const [url, setUrl] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const open = () => startTransition(async () => {
    const result = await getPaymentLink(invoiceId).catch(() => ({ success: false, message: "Could not reach the server. Please try again.", url: undefined }));
    if (result.url) setUrl(result.url);
    else toast({ title: result.message ?? "Could not save. Please try again.", variant: "destructive" });
  });
  return (
    <>
      <Button variant="ghost" size="sm" onClick={open} disabled={pending}>{pending ? <Loader2 className="animate-spin" /> : <Link2 />}{t("Payment link")}</Button>
      <Dialog open={Boolean(url)} onOpenChange={(next) => !next && setUrl(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("Payment link")}</DialogTitle>
            <DialogDescription>{t("Send this to your client. It shows the amount and your account details, and they tell you when they have paid.")}</DialogDescription>
          </DialogHeader>
          {url ? (
            <div className="space-y-3">
              <Input readOnly value={url} dir="ltr" aria-label={t("Payment link")} onFocus={(event) => event.target.select()} />
              <div className="flex flex-wrap gap-2">
                <CopyButton text={url} label="Copy link" />
                <Button asChild size="sm" variant="outline"><a href={`https://wa.me/?text=${encodeURIComponent(`${t("Invoice {0}", [invoiceNumber])}: ${url}`)}`} target="_blank" rel="noopener noreferrer">{t("Send on WhatsApp")}</a></Button>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
