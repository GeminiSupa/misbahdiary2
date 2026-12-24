"use client";

import { useId, useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
  const id = useId();
  const [typed, setTyped] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <Dialog open onOpenChange={(open) => !open && !pending && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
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
            <Label htmlFor={id}>Type &ldquo;{phrase}&rdquo; to confirm</Label>
            <Input id={id} value={typed} autoComplete="off" onChange={(event) => setTyped(event.target.value)} />
          </div>
          {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
          <DialogFooter>
            <Button type="button" variant="outline" disabled={pending} onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="destructive" disabled={pending || typed.trim() !== phrase.trim()}>
              {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Delete for good
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
