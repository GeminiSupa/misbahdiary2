"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { deleteMatter } from "@/app/[locale]/(app)/cases/[id]/actions";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useT } from "#i18n";

type DeleteMatterButtonProps = {
  matterId: string;
  matterSerial: string;
  variant?: "default" | "destructive" | "outline" | "ghost" | "link" | "secondary";
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
};

export function DeleteMatterButton({
  matterId,
  matterSerial,
  variant = "outline",
  size = "sm",
  className,
}: DeleteMatterButtonProps) {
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
        const result = await deleteMatter(matterId);
        if (result.success) {
          setOpen(false);
          toast({
            title: "Matter deleted",
            description: `Matter ${matterSerial} has been successfully deleted.`,
            variant: "success",
          });
          router.push("/cases");
          router.refresh();
        } else {
          const errorMsg = result.message || "Failed to delete matter";
          setError(errorMsg);
          toast({
            title: "Error",
            description: errorMsg,
            variant: "destructive",
          });
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Failed to delete matter";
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
        className={cn(variant === "outline" && "text-destructive hover:text-destructive", className)}
      >
        {isPending ? (<Loader2 className="h-4 w-4 shrink-0 animate-spin" />) : (<Trash2 className="h-4 w-4 shrink-0" />)}
        <span className="whitespace-nowrap">{t("Delete")}</span>
      </Button>

      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        onConfirm={handleDelete}
        title={t("Delete this matter?")}
        description={t("Matter {0}, its hearings and its documents will be deleted for good. Its invoices stay in Billing.", [matterSerial])}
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
