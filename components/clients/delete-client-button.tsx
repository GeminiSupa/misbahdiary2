"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { deleteClient } from "@/app/[locale]/(app)/clients/actions";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useT } from "#i18n";

type DeleteClientButtonProps = {
  clientId: string;
  clientName: string;
  variant?: "default" | "destructive" | "outline" | "ghost" | "link" | "secondary";
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
};

export function DeleteClientButton({
  clientId,
  clientName,
  variant = "outline",
  size = "sm",
  className,
}: DeleteClientButtonProps) {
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
        const result = await deleteClient(clientId);
        if (result.success) {
          setOpen(false);
          toast({
            title: "Client deleted",
            description: `${clientName} was deleted.`,
            variant: "success",
          });
          router.refresh();
          router.push("/clients");
        } else {
          const errorMsg = result.message || "Failed to delete client";
          setError(errorMsg);
          toast({
            title: "Error",
            description: errorMsg,
            variant: "destructive",
          });
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Failed to delete client";
        setError(errorMsg);
        toast({
          title: "Error",
          description: errorMsg,
          variant: "destructive",
        });
      }
    });
  };

  return (
    <>
      <Button
        variant={variant}
        size={size}
        onClick={() => setOpen(true)}
        disabled={isPending}
        className={cn("text-destructive hover:bg-destructive-soft hover:text-destructive", className)}
      >
        {isPending ? (<Loader2 className="h-4 w-4 shrink-0 animate-spin" />) : (<Trash2 className="h-4 w-4 shrink-0" />)}
        {t("Delete")}
      </Button>

      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        onConfirm={handleDelete}
        title={t("Delete {0}?", [clientName])}
        description={t("This cannot be undone. A client with matters or invoices cannot be deleted until those are removed.")}
        confirmText={t("Delete client")}
        cancelText="Cancel"
        variant="destructive"
      />

      {error && (<Alert variant="destructive" className="mt-2">
          <AlertDescription>{t.msg(error)}</AlertDescription>
        </Alert>)}
    </>
  );
}
