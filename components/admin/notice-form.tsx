"use client";

import { useId, useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { sendNotice, type NoticeInput } from "@/app/[locale]/(app)/admin/account-actions";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useT } from "#i18n";

export function NoticeForm({
  firms,
  person,
  initialFirmId,
}: {
  firms: { id: string; name: string }[];
  person: { id: string; name: string } | null;
  initialFirmId: string | null;
}) {
  const t = useT();
  const id = useId();
  const { toast } = useToast();
  // "all", "user:<id>" or "firm:<id>"
  const [to, setTo] = useState(person ? `user:${person.id}` : initialFirmId ? `firm:${initialFirmId}` : "");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();

  const send = () =>
    startTransition(async () => {
      setError(null);
      const [audience, targetId] = to.split(":");
      const result = await sendNotice({ audience: audience as NoticeInput["audience"], targetId: targetId ?? null, title, message });
      if (!result.success) {
        setError(result.message ?? "Something went wrong.");
        return;
      }
      toast({ title: "Notice sent", description: result.message, variant: "success" });
      setTitle("");
      setMessage("");
    });

  return (
    <form
      className="max-w-2xl space-y-4 rounded-xl border border-border bg-card p-4 sm:p-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (to === "all") setConfirming(true);
        else send();
      }}
    >
      <div className="space-y-1.5">
        <Label htmlFor={`${id}-to`}>{t("To")}</Label>
        <NativeSelect id={`${id}-to`} required value={to} onChange={(event) => setTo(event.target.value)}>
          <option value="" disabled>{t("Choose")}</option>
          {person ? <option value={`user:${person.id}`}>{person.name}</option> : null}
          <option value="all">{t("Everyone in every firm")}</option>
          <optgroup label={t("One firm")}>
            {firms.map((firm) => <option key={firm.id} value={`firm:${firm.id}`}>{firm.name}</option>)}
          </optgroup>
        </NativeSelect>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${id}-title`}>{t("Title")}</Label>
        <Input id={`${id}-title`} required minLength={3} maxLength={100} value={title} onChange={(event) => setTitle(event.target.value)} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${id}-message`}>{t("Message")}</Label>
        <Textarea id={`${id}-message`} required minLength={3} maxLength={2000} rows={6} value={message} onChange={(event) => setMessage(event.target.value)} />
      </div>
      {error ? <p role="alert" className="text-sm text-destructive">{t.msg(error)}</p> : null}
      <Button type="submit" disabled={pending}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}{" "}{t("Send notice")}
      </Button>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        onConfirm={send}
        title={t("Send this to everyone?")}
        description={t("Every team member of every firm will see it. A notice cannot be taken back.")}
        confirmText={t("Send to everyone")}
      />
    </form>
  );
}
