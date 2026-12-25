"use client";

import { useId, useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useT } from "#i18n";

/** Permanent deletion: the admin has to type `phrase` first. The server checks it again. */
export function DeleteDialog({
  title,
  description,
  phrase,
  onDelete,
  onClose,
}: {
  title: string;
  description: string;
  phrase: string;
  onDelete: (typed: string) => Promise<{ success: boolean; message?: string }>;
  onClose: () => void;
}) {
  const t = useT();
  const id = useId();
  const [typed, setTyped] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <Dialog open onOpenChange={(open) => !open && !pending && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t(title)}</DialogTitle>
          <DialogDescription>{t(description)}</DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            setError(null);
            startTransition(async () => {
              const result = await onDelete(typed);
              if (!result.success) setError(result.message ?? "Something went wrong.");
            });
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor={id}>{t("Type “{0}” to confirm", [phrase])}</Label>
            <Input id={id} value={typed} autoComplete="off" onChange={(event) => setTyped(event.target.value)} />
          </div>
          {error ? <p role="alert" className="max-h-40 overflow-y-auto whitespace-pre-line text-sm text-destructive">{error.split("\n").map(t.msg).join("\n")}</p> : null}
          <DialogFooter>
            <Button type="button" variant="outline" disabled={pending} onClick={onClose}>{t("Cancel")}</Button>
            <Button type="submit" variant="destructive" disabled={pending || typed.trim() !== phrase.trim()}>
              {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}{" "}{t("Delete for good")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
