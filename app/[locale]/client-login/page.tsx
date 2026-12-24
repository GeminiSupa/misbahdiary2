"use client";

import { Suspense, useState } from "react";
import Link from "@/components/i18n/link";
import { useSearchParams } from "next/navigation";
import { Loader2, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TURNSTILE_SITE_KEY, TurnstileWidget } from "@/components/security/turnstile-widget";
import { useT } from "#i18n";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** Lets a client get a fresh login link by email. */
function RequestLinkForm({ intro }: { intro: string }) {
  const t = useT();
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  const captchaRequired = Boolean(TURNSTILE_SITE_KEY);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      const response = await fetch("/api/client/request-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, turnstileToken: captchaToken ?? undefined }),
      });
      const result = (await response.json().catch(() => null)) as { message?: string } | null;
      if (!response.ok) {
        setError(result?.message ?? "Couldn't send the link. Please try again.");
        return;
      }
      setSent(true);
    } catch {
      setError("Couldn't reach the server. Check your internet connection and try again.");
    } finally {
      setPending(false);
      if (captchaRequired) setCaptchaResetKey((key) => key + 1);
    }
  };

  if (sent) {
    return (
      <div className="space-y-4 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success-soft">
          <MailCheck className="h-7 w-7 text-success" />
        </div>
        <h1 className="text-xl font-semibold text-foreground sm:text-2xl">{t("Check your email")}</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {t.rich("If your lawyer has given <0>{1}</0> portal access, a login link is on its way. It works for 15 minutes.", [(children) => <span className="font-semibold text-foreground">{children}</span>, email])}
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="inline-block py-3 text-sm font-medium text-primary underline underline-offset-4"
        >
          {t("Use a different email")}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="space-y-2 text-center">
        <h1 className="text-xl font-semibold text-foreground sm:text-2xl">{t("Client portal")}</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">{intro}</p>
      </div>

      {error ? (<p role="alert" className="rounded-lg border border-destructive/40 bg-destructive-soft p-3 text-sm text-destructive">
          {t.msg(error)}
        </p>) : null}

      <div className="space-y-2">
        <Label htmlFor="client-email">
          {t("Your email")}
        </Label>
        <Input
          id="client-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          placeholder={t("The email your lawyer has on file")}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
         
        />
      </div>

      <TurnstileWidget onToken={setCaptchaToken} resetKey={captchaResetKey} className="min-h-[65px] w-full" />

      <Button type="submit" className="w-full" disabled={pending || (captchaRequired && !captchaToken)}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {t("Email me a login link")}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        {t.rich("Are you a lawyer? <0>Lawyer sign in</0>", [(children) => <Link href="/sign-in" className="inline-block py-3 text-foreground underline underline-offset-4">{children}</Link>])}
      </p>
    </form>
  );
}

function ClientLoginInner() {
  const t = useT();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const error = searchParams.get("error");
  const tokenOk = Boolean(token && UUID_RE.test(token));

  if (error === "link-expired") {
    return <RequestLinkForm intro={t("That link has expired or was already used. Enter your email and we'll send a new one.")} />;
  }

  if (!token || !tokenOk) {
    return <RequestLinkForm intro={t("Enter your email and we'll send you a secure login link.")} />;
  }

  // The one-time link is used only when the person taps Continue, so email
  // security scanners that open links automatically can't use it up.
  const continueUrl = `/api/auth/magic-redirect?token=${encodeURIComponent(token)}`;

  return (
    <div className="space-y-6 text-center">
      <h1 className="text-xl font-semibold text-foreground sm:text-2xl">{t("Client portal")}</h1>
      <p className="text-sm leading-relaxed text-muted-foreground">
        {t("Tap the button below to sign in securely to your client portal.")}
      </p>
      <Button asChild className="w-full">
        <a href={continueUrl}>{t("Continue to my portal")}</a>
      </Button>
      <p className="text-xs text-foreground/50">{t("This link can be used once and expires 15 minutes after it was sent.")}</p>
    </div>
  );
}

export default function ClientLoginPage() {
  const t = useT();
  return (
    <Suspense
      fallback={
        <div className="space-y-3 text-center">
          <h1 className="text-xl font-semibold text-foreground">{t("Client portal")}</h1>
          <p className="text-sm text-muted-foreground">{t("Loading…")}</p>
        </div>
      }
    >
      <ClientLoginInner />
    </Suspense>
  );
}
