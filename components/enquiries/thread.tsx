"use client";

import { useId, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Send, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PAKISTAN_ZONE, formatDateTime } from "@/lib/time";
import { cn } from "@/lib/utils";
import { MAX_MESSAGE } from "@/lib/validation/enquiry";
import { useT } from "#i18n";

type Result = { success: boolean; message?: string };

/** One conversation, used by the lawyer and by the client. `me` is whoever is reading. */
export function Thread({
  me,
  otherName,
  messages,
  onSend,
  onDelete,
  afterDelete,
  zone = PAKISTAN_ZONE,
}: {
  me: "client" | "lawyer";
  otherName: string;
  messages: { id: string; sender: "client" | "lawyer"; body: string; created_at: string }[];
  onSend: (text: string) => Promise<Result>;
  onDelete: () => Promise<Result>;
  afterDelete: string;
  /** Where the lawyer works. */
  zone?: string;
}) {
  const t = useT();
  const id = useId();
  const router = useRouter();
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();

  const run = (action: () => Promise<Result>, done: () => void) =>
    startTransition(async () => {
      setError(null);
      const result = await action().catch(() => ({ success: false, message: "Could not reach the server. Please try again." }));
      if (result.success) done();
      else setError(result.message ?? "Something went wrong.");
    });

  return (
    <div className="space-y-5">
      <ol className="space-y-3" aria-label={t("Messages")}>
        {messages.map((message) => {
          const mine = message.sender === me;
          return (
            <li key={message.id} className={cn("flex", mine && "justify-end")}>
              <div className={cn("max-w-[85%] rounded-xl px-4 py-3", mine ? "bg-primary text-primary-foreground" : "border border-border bg-card")}>
                <p className="text-sm font-semibold">{mine ? t("You") : otherName}</p>
                <p className="mt-0.5 whitespace-pre-line break-words">{t(message.body)}</p>
                <p className={cn("mt-1 text-xs", mine ? "text-primary-foreground/80" : "text-muted-foreground")}>
                  {t.date(formatDateTime(message.created_at, zone))}
                </p>
              </div>
            </li>
          );
        })}
      </ol>

      <form
        className="space-y-2"
        onSubmit={(event) => {
          event.preventDefault();
          run(
            () => onSend(text),
            () => {
              setText("");
              router.refresh();
            },
          );
        }}
      >
        <Label htmlFor={id}>{t("Your message")}</Label>
        <Textarea id={id} rows={4} required maxLength={MAX_MESSAGE} value={text} onChange={(event) => setText(event.target.value)} />
        {error ? <p role="alert" className="text-sm text-destructive">{t.msg(error)}</p> : null}
        <div className="flex flex-wrap justify-between gap-2">
          <Button type="submit" disabled={pending || !text.trim()}>
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}{" "}{t("Send")}
          </Button>
          <Button type="button" variant="ghost" className="text-destructive" disabled={pending} onClick={() => setConfirming(true)}>
            <Trash2 className="h-4 w-4" />{" "}{t("Delete conversation")}
          </Button>
        </div>
      </form>

      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        onConfirm={() => run(onDelete, () => router.replace(afterDelete))}
        title={t("Delete this conversation?")}
        description={t("It is deleted for you and for {0}. This cannot be undone.", [otherName])}
        confirmText={t("Delete")}
        variant="destructive"
      />
    </div>
  );
}
