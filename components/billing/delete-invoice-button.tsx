"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Loader2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { deleteInvoice, voidInvoice } from "@/app/[locale]/(app)/billing/actions";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { useT } from "#i18n";

type DeleteInvoiceButtonProps = {
  invoiceId: string;
  invoiceNumber: string;
  status: string;
  variant?: "default" | "destructive" | "outline" | "ghost" | "link" | "secondary";
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
};

export function DeleteInvoiceButton({
  invoiceId,
  invoiceNumber,
  status,
  variant = "outline",
  size = "sm",
  className,
}: DeleteInvoiceButtonProps) {
  const t = useT();
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = () => {
    setError(null);
    startTransition(async () => {
      try {
        const result = await deleteInvoice(invoiceId);
        if (result.success) {
          setOpen(false);
          toast({
            title: "Invoice deleted",
            description: `Invoice ${invoiceNumber} has been successfully deleted.`,
            variant: "success",
          });
          router.refresh();
        } else {
          const errorMsg = result.message || "Failed to delete invoice";
          setError(errorMsg);
          toast({
            title: "Error",
            description: errorMsg,
            variant: "destructive",
          });
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Failed to delete invoice";
        setError(errorMsg);
        toast({
          title: "Error",
          description: errorMsg,
          variant: "destructive",
        });
      }
    });
  };

  // Only show delete for draft invoices
  if (status !== "draft") {
    return null;
  }

  return (
    <>
      <Button
        variant={variant}
        size={size}
        onClick={() => setOpen(true)}
        disabled={isPending}
        className={className}
      >
        {isPending ? (<Loader2 className="h-4 w-4 shrink-0 animate-spin" />) : (<Trash2 className="h-4 w-4 shrink-0" />)}
        <span className="whitespace-nowrap">{t("Delete")}</span>
      </Button>

      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        onConfirm={handleDelete}
        title={t("Delete this invoice?")}
        description={t("Draft {0} will be deleted for good. Its time entries become unbilled again.", [invoiceNumber])}
        confirmText={t("Delete")}
        cancelText="Cancel"
        variant="destructive"
      />

      {error && (<Alert variant="destructive" className="mt-2">
          <AlertDescription>{t.msg(error)}</AlertDescription>
        </Alert>)}
    </>
  );
}

export function VoidInvoiceButton({
  invoiceId,
  invoiceNumber,
  status,
  variant = "outline",
  size = "sm",
  className,
}: DeleteInvoiceButtonProps) {
  const t = useT();
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleVoid = () => {
    setError(null);
    startTransition(async () => {
      try {
        const result = await voidInvoice(invoiceId);
        if (result.success) {
          setOpen(false);
          toast({
            title: "Invoice voided",
            description: `Invoice ${invoiceNumber} has been voided.`,
            variant: "success",
          });
          router.refresh();
        } else {
          const errorMsg = result.message || "Failed to void invoice";
          setError(errorMsg);
          toast({
            title: "Error",
            description: errorMsg,
            variant: "destructive",
          });
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Failed to void invoice";
        setError(errorMsg);
        toast({
          title: "Error",
          description: errorMsg,
          variant: "destructive",
        });
      }
    });
  };

  // Only show void for non-draft, non-void invoices
  if (status === "draft" || status === "void") {
    return null;
  }

  return (
    <>
      <Button
        variant={variant}
        size={size}
        onClick={() => setOpen(true)}
        disabled={isPending}
        className={className}
      >
        {isPending ? (<Loader2 className="h-4 w-4 shrink-0 animate-spin" />) : (<XCircle className="h-4 w-4 shrink-0" />)}
        <span className="whitespace-nowrap">{t("Void")}</span>
      </Button>

      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        onConfirm={handleVoid}
        title={t("Void this invoice?")}
        description={t("Invoice {0} will no longer count as money owed. It stays in your records, and this cannot be undone.", [invoiceNumber])}
        confirmText={t("Void Invoice")}
        cancelText="Cancel"
        variant="destructive"
      />

      {error && (<Alert variant="destructive" className="mt-2">
          <AlertDescription>{t.msg(error)}</AlertDescription>
        </Alert>)}
    </>
  );
}
