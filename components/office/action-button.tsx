"use client";

import { useState, useTransition, type ComponentProps, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/hooks/use-toast";
import { useT } from "#i18n";

/** Runs one server action, after a question when `confirm` is given. */
export function ActionButton({ action, label, icon, confirm, variant = "outline", size = "sm", done }: {
  action: () => Promise<{ success: boolean; message?: string }>;
  label: string;
  icon?: ReactNode;
  confirm?: { title: string; description: string; button: string };
  variant?: ComponentProps<typeof Button>["variant"];
  size?: ComponentProps<typeof Button>["size"];
  done?: string;
}) {
  const t = useT();
  const { toast } = useToast();
  const [asking, setAsking] = useState(false);
  const [pending, startTransition] = useTransition();
  const run = () =>
    startTransition(async () => {
      const result = await action().catch(() => ({ success: false, message: "Could not reach the server. Please try again." }));
      if (!result.success) toast({ title: result.message ?? "Could not save. Please try again.", variant: "destructive" });
      else if (done) toast({ title: done, description: result.message, variant: "success" });
    });
  return (
    <>
      <Button type="button" variant={variant} size={size} disabled={pending} onClick={() => (confirm ? setAsking(true) : run())}>
        {pending ? <Loader2 className="animate-spin" /> : icon}{t(label)}
      </Button>
      {confirm ? <ConfirmDialog open={asking} onOpenChange={setAsking} onConfirm={run} title={confirm.title} description={confirm.description} confirmText={confirm.button} /> : null}
    </>
  );
}
