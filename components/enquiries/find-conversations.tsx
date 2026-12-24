"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { sendMyLinks } from "@/app/[locale]/conversation/actions";
import { TURNSTILE_SITE_KEY, TurnstileWidget } from "@/components/security/turnstile-widget";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useT } from "#i18n";

export function FindConversations() {
  const t = useT();
  const [email, setEmail] = useState("");
  const [captcha, setCaptcha] = useState<string | null>(null);
  const [captchaKey, setCaptchaKey] = useState(0);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="mt-6 space-y-4 rounded-xl border border-border bg-card p-5"
      onSubmit={(event) => {
        event.preventDefault();
        startTransition(async () => {
          const result = await sendMyLinks(email, captcha).catch(() => ({ success: false, message: undefined }));
          setNote({
            ok: result.success,
            text: result.success
              ? "If this address has conversations, the links are on their way. Check your spam folder too."
              : (result.message ?? "Something went wrong. Please try again."),
          });
          setCaptchaKey((key) => key + 1);
        });
      }}
    >
      <div className="space-y-1.5">
        <Label htmlFor="conversation-email">{t("Email")}</Label>
        <Input id="conversation-email" type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
      </div>
      <TurnstileWidget onToken={setCaptcha} resetKey={captchaKey} />
      {note ? <p role={note.ok ? "status" : "alert"} className={note.ok ? "text-sm" : "text-sm text-destructive"}>{t(note.text)}</p> : null}
      <Button type="submit" disabled={pending || (Boolean(TURNSTILE_SITE_KEY) && !captcha)}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}{" "}{t("Send me the links")}
      </Button>
    </form>
  );
}
