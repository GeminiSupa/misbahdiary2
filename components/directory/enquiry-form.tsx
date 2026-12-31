"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import Link from "@/components/i18n/link";
import { Loader2, MailCheck, Send } from "lucide-react";
import { TURNSTILE_SITE_KEY, TurnstileWidget } from "@/components/security/turnstile-widget";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { NativeSelect } from "@/components/ui/native-select";
import { ABROAD } from "@/lib/immigration/countries";
import { SERVICES, WORLD_LANGUAGES } from "@/lib/immigration/licences";
import { KEY_DATES, MAX_MESSAGE, enquirySchema } from "@/lib/validation/enquiry";
import { useT } from "#i18n";

type FieldName = "name" | "location" | "email" | "phone" | "message" | "keyDate" | "safeContact";
type Errors = Partial<Record<FieldName, string[]>>;

const FIELDS: { name: "name" | "location" | "email" | "phone"; label: string; hint?: string; type?: string; autoComplete: string }[] = [
  { name: "name", label: "Your name", autoComplete: "name" },
  { name: "location", label: "City and country (optional)", autoComplete: "off" },
  { name: "email", label: "Email", hint: "We send you a private link to the conversation.", type: "email", autoComplete: "email" },
  { name: "phone", label: "Phone", hint: "With country code, such as +44 or +971.", type: "tel", autoComplete: "tel" },
];

/** `abroad` is the country of an immigration lawyer. They need a few more facts to answer quickly. */
export function EnquiryForm({ slug, lawyerName, abroad = null, languages }: { slug: string; lawyerName: string; abroad?: string | null; languages?: string[] }) {
  const t = useT();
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
    errors[name] ? <p id={`${id}-${name}-note`} className="text-sm text-destructive">{t(errors[name]![0])}</p> : null;

  return (
    <section id="message" className="mt-6 scroll-mt-24 rounded-xl border border-border bg-card p-5 sm:p-8">
      {sent ? (<div role="status">
          <MailCheck className="h-8 w-8 text-success" aria-hidden />
          <h2 className="mt-3 text-xl font-bold">{t("Message sent to {0}", [lawyerName])}</h2>
          <p className="mt-1 text-muted-foreground">
            {sent.emailed ? t("We emailed you a private link to the conversation. We will also email you when they reply.") : t("Open your conversation and save its address. It is the only way back to it. The lawyer can also use the contact details you gave.")}
          </p>
          <Button asChild className="mt-4">
            <Link href={sent.path}>{t("Open conversation")}</Link>
          </Button>
        </div>) : (<form onSubmit={submit} noValidate className="space-y-4">
          <div>
            <h2 className="text-xl font-bold">{t("Send a message")}</h2>
            <p className="mt-1 text-muted-foreground">
              {t("No password needed. Give an email address, a phone number, or both. Only {0} sees them.", [lawyerName])}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {FIELDS.map(({ name, label, hint, type, autoComplete }) => (
              <div key={name} className="min-w-0 space-y-1.5">
                <Label htmlFor={`${id}-${name}`}>{t(label)}</Label>
                <Input
                  id={`${id}-${name}`}
                  name={name}
                  type={type}
                  autoComplete={autoComplete}
                  aria-invalid={Boolean(errors[name])}
                  aria-describedby={hint || errors[name] ? `${id}-${name}-note` : undefined}
                />
                {errorText(name) ?? (hint ? <p id={`${id}-${name}-note`} className="text-sm text-muted-foreground">{t(hint)}</p> : null)}
              </div>
            ))}
          </div>
          {abroad ? <Intake id={id} country={abroad} languages={languages} errorText={errorText} /> : null}
          <div className="space-y-1.5">
            <Label htmlFor={`${id}-message`}>{t("What do you need help with?")}</Label>
            <Textarea
              id={`${id}-message`}
              name="message"
              rows={5}
              maxLength={MAX_MESSAGE}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={`${id}-message-note`}
            />
            {errorText("message") ?? (<p id={`${id}-message-note`} className="text-sm text-muted-foreground">
                {abroad
                  ? t("Two or three sentences are enough. Do not write your whole story, names of people at risk or ID numbers here. Tell the lawyer in private.")
                  : t("Keep it short. Do not send ID numbers, passwords or bank details here.")}
              </p>)}
          </div>
          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
          <TurnstileWidget onToken={setCaptcha} resetKey={captchaKey} />
          {formError ? <p role="alert" className="text-sm text-destructive">{t.msg(formError)}</p> : null}
          <Button type="submit" disabled={busy || (Boolean(TURNSTILE_SITE_KEY) && !captcha)}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}{" "}{t("Send message")}
          </Button>
          <p className="text-sm text-muted-foreground">
            {t.rich("Sending a message does not make {0} your lawyer. See our <1>privacy policy</1>. Already wrote to a lawyer? <2>Find your conversations</2>", [lawyerName, (children) => <Link href="/privacy" className="text-primary underline">{children}</Link>, (children) => <Link href="/conversation" className="text-primary underline">{children}</Link>])}
          </p>
        </form>)}
    </section>
  );
}

function Intake({ id, country, languages, errorText }: { id: string; country: string; languages?: string[]; errorText: (name: FieldName) => ReactNode }) {
  const t = useT();
  const select = (name: string, label: string, any: string, options: readonly (readonly [string, string])[], value = "") => (
    <div className="min-w-0 space-y-1.5">
      <Label htmlFor={`${id}-${name}`}>{t(label)}</Label>
      <NativeSelect id={`${id}-${name}`} name={name} defaultValue={value}>
        <option value="">{t(any)}</option>
        {options.map(([option, text]) => <option key={option} value={option}>{t(text)}</option>)}
      </NativeSelect>
    </div>
  );
  const same = (values: readonly string[]) => values.map((value) => [value, value] as const);
  return (
    <fieldset className="space-y-4 rounded-xl bg-muted p-4">
      <legend className="sr-only">{t("About your case")}</legend>
      <p className="text-sm text-muted-foreground">{t("These answers are optional. They tell the lawyer how urgent your case is.")}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {select("need", "What do you need?", "Choose", same(SERVICES))}
        {select("caseCountry", "Country of the case", "Choose", ABROAD.map((item) => [item.code, item.name] as const), country)}
        {select("language", "Language you want to speak", "Choose", same([...new Set([...(languages ?? []), ...WORLD_LANGUAGES])]))}
        {select("keyDateKind", "Most important date", "Choose", same(KEY_DATES))}
        <div className="min-w-0 space-y-1.5">
          <Label htmlFor={`${id}-keyDate`}>{t("That date")}</Label>
          <Input id={`${id}-keyDate`} name="keyDate" type="date" />
          {errorText("keyDate")}
        </div>
        <div className="min-w-0 space-y-1.5">
          <Label htmlFor={`${id}-safeContact`}>{t("Safe way to contact you")}</Label>
          <Input id={`${id}-safeContact`} name="safeContact" maxLength={200} placeholder={t("For example: WhatsApp only, after 6 pm")} />
          {errorText("safeContact")}
        </div>
      </div>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium">
        <input type="checkbox" name="detained" value="yes" className="h-5 w-5 shrink-0 accent-primary" />
        {t("The person is in detention now")}
      </label>
    </fieldset>
  );
}
