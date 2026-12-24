"use client";

import { useId, useState, type FormEvent } from "react";
import Link from "next/link";
import { Loader2, MailCheck, Send } from "lucide-react";
import { TURNSTILE_SITE_KEY, TurnstileWidget } from "@/components/security/turnstile-widget";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MAX_MESSAGE, enquirySchema } from "@/lib/validation/enquiry";

type FieldName = "name" | "location" | "email" | "phone" | "message";
type Errors = Partial<Record<FieldName, string[]>>;

const FIELDS: { name: Exclude<FieldName, "message">; label: string; hint?: string; type?: string; autoComplete: string }[] = [
  { name: "name", label: "Your name", autoComplete: "name" },
  { name: "location", label: "City and country (optional)", autoComplete: "off" },
  { name: "email", label: "Email", hint: "We send you a private link to the conversation.", type: "email", autoComplete: "email" },
  { name: "phone", label: "Phone", hint: "With country code, such as +44 or +971.", type: "tel", autoComplete: "tel" },
];

export function EnquiryForm({ slug, lawyerName }: { slug: string; lawyerName: string }) {
  const id = useId();
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [captcha, setCaptcha] = useState<string | null>(null);
  const [captchaKey, setCaptchaKey] = useState(0);
  const [sent, setSent] = useState<{ path: string; emailed: boolean } | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    const payload = { ...Object.fromEntries(new FormData(event.currentTarget)), slug, turnstileToken: captcha };
    const parsed = enquirySchema.safeParse(payload);
    setErrors(parsed.success ? {} : parsed.error.flatten().fieldErrors);
    if (!parsed.success) return;

    setBusy(true);
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (result.success) {
        setSent({ path: result.path, emailed: result.emailed });
        return;
      }
      setErrors(result.fieldErrors ?? {});
      setFormError(result.message);
      setCaptchaKey((key) => key + 1);
    } catch {
      setFormError("Could not reach the server. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  const errorText = (name: FieldName) =>
    errors[name] ? <p id={`${id}-${name}-note`} className="text-sm text-destructive">{errors[name]![0]}</p> : null;

  return (
    <section id="message" className="mt-6 scroll-mt-24 rounded-xl border border-border bg-card p-5 sm:p-8">
      {sent ? (
        <div role="status">
          <MailCheck className="h-8 w-8 text-success" aria-hidden />
          <h2 className="mt-3 text-xl font-bold">Message sent to {lawyerName}</h2>
          <p className="mt-1 text-muted-foreground">
            {sent.emailed
              ? "We emailed you a private link to the conversation. We will also email you when they reply."
              : "Open your conversation and save its address. It is the only way back to it. The lawyer can also use the contact details you gave."}
          </p>
          <Button asChild className="mt-4">
            <Link href={sent.path}>Open conversation</Link>
          </Button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-4">
          <div>
            <h2 className="text-xl font-bold">Send a message</h2>
            <p className="mt-1 text-muted-foreground">
              No password needed. Give an email address, a phone number, or both. Only {lawyerName} sees them.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {FIELDS.map(({ name, label, hint, type, autoComplete }) => (
              <div key={name} className="min-w-0 space-y-1.5">
                <Label htmlFor={`${id}-${name}`}>{label}</Label>
                <Input
                  id={`${id}-${name}`}
                  name={name}
                  type={type}
                  autoComplete={autoComplete}
                  aria-invalid={Boolean(errors[name])}
                  aria-describedby={hint || errors[name] ? `${id}-${name}-note` : undefined}
                />
                {errorText(name) ?? (hint ? <p id={`${id}-${name}-note`} className="text-sm text-muted-foreground">{hint}</p> : null)}
              </div>
            ))}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`${id}-message`}>What do you need help with?</Label>
            <Textarea
              id={`${id}-message`}
              name="message"
              rows={5}
              maxLength={MAX_MESSAGE}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={`${id}-message-note`}
            />
            {errorText("message") ?? (
              <p id={`${id}-message-note`} className="text-sm text-muted-foreground">
                Keep it short. Do not send ID numbers, passwords or bank details here.
              </p>
            )}
          </div>
          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
          <TurnstileWidget onToken={setCaptcha} resetKey={captchaKey} />
          {formError ? <p role="alert" className="text-sm text-destructive">{formError}</p> : null}
          <Button type="submit" disabled={busy || (Boolean(TURNSTILE_SITE_KEY) && !captcha)}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Send message
          </Button>
          <p className="text-sm text-muted-foreground">
            Sending a message does not make {lawyerName} your lawyer. See our{" "}
            <Link href="/privacy" className="text-primary underline">privacy policy</Link>. Already wrote to a lawyer?{" "}
            <Link href="/conversation" className="text-primary underline">Find your conversations</Link>
          </p>
        </form>
      )}
    </section>
  );
}
