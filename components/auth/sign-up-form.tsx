"use client";

import { useState } from "react";
import Link from "@/components/i18n/link";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { GoogleButton } from "@/components/auth/google-button";
import { Check, Loader2, MailCheck } from "lucide-react";
import { TURNSTILE_SITE_KEY, TurnstileWidget } from "@/components/security/turnstile-widget";
import { useT } from "#i18n";

const signUpSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  fullName: z.string().trim().min(2, "Enter your full name").max(120, "Name is too long"),
});

const BENEFITS = [
  "Free for solo advocates and firms. No card needed.",
  "Works on your phone and your computer, in Urdu and English.",
  "Your files are private to your firm.",
];

type SignUpValues = z.infer<typeof signUpSchema>;

export function SignUpForm() {
  const t = useT();
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  const captchaRequired = Boolean(TURNSTILE_SITE_KEY);

  const form = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { email: "", fullName: "" },
  });

  const handleSignUp = async (values: SignUpValues) => {
    setError(null);
    setIsSubmitting(true);
    const email = values.email.trim().toLowerCase();

    try {
      const response = await fetch("/api/auth/sign-up", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          fullName: values.fullName.trim(),
          turnstileToken: captchaToken ?? undefined,
        }),
      });
      const result = (await response.json().catch(() => null)) as { error?: string } | null;

      if (!response.ok) {
        setError(result?.error || "Unable to create your account. Please try again.");
        return;
      }

      setSentTo(email);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError("Couldn't reach the server. Check your internet connection and try again.");
    } finally {
      setIsSubmitting(false);
      // Security-check tokens are single-use; fetch a fresh one for any retry.
      if (captchaRequired) setCaptchaResetKey((key) => key + 1);
    }
  };

  if (sentTo) {
    return (
      <div className="space-y-6">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success-soft sm:mx-0">
          <MailCheck className="h-7 w-7 text-success" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t("Check your email")}</h1>
          <p className="mt-3 text-sm text-muted-foreground sm:text-base">
            {t.rich("We sent a link to <0>{1}</0>. Open it to confirm your email and choose your password.", [(children) => <span className="font-semibold text-foreground">{children}</span>, sentTo])}
          </p>
          <p className="mt-3 text-sm text-muted-foreground">
            {t("Not there after a few minutes? Check your spam folder, or submit the form again with the same email to get a fresh link.")}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={() => {
            setSentTo(null);
            setError(null);
          }}
        >
          {t("Use a different email")}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t("Create your free account")}</h1>
        <p className="mt-2 text-sm text-muted-foreground sm:text-base">
          {t("Keep every case, court date and fee in one diary.")}
        </p>
        <ul className="mt-4 space-y-2 text-sm sm:text-base">
          {BENEFITS.map((benefit) => (
            <li key={benefit} className="flex gap-2.5">
              <Check className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-hidden />
              {t(benefit)}
            </li>
          ))}
        </ul>
      </div>

      {error ? (<Alert variant="destructive">
          <AlertTitle>{t("Unable to sign up")}</AlertTitle>
          <AlertDescription>{t.msg(error)}</AlertDescription>
        </Alert>) : null}

      <GoogleButton disabled={isSubmitting} onError={setError} />
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <span className="h-px flex-1 bg-border" aria-hidden />
        {t("or use your email")}
        <span className="h-px flex-1 bg-border" aria-hidden />
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSignUp)} className="space-y-5">
          <FormField
            control={form.control}
            name="fullName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("Full name")}</FormLabel>
                <FormControl>
                  <Input {...field} placeholder={t("Adv. Ayesha Khan")} autoComplete="name" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("Email")}</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="email"
                    inputMode="email"
                    placeholder={t("you@lawfirm.pk")}
                    autoComplete="email"
                   
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <p className="text-sm text-muted-foreground">
            {t("You'll choose your password after confirming your email.")}
          </p>

          <TurnstileWidget onToken={setCaptchaToken} resetKey={captchaResetKey} className="min-h-[65px] w-full" />

          <Button
            type="submit"
            className="w-full"
            disabled={isSubmitting || (captchaRequired && !captchaToken)}
          >
            {isSubmitting ? (<>
                <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                <span>{t("Sending link...")}</span>
              </>) : (<span>{t("Create free account")}</span>)}
          </Button>

          <p className="text-center text-xs leading-relaxed text-muted-foreground">
            {t.rich("By creating an account you agree to our <0>Terms</0> and <1>Privacy Policy</1>.", [(children) => <Link href="/terms" className="inline-block py-1 text-muted-foreground underline underline-offset-4">{children}</Link>, (children) => <Link href="/privacy" className="inline-block py-1 text-muted-foreground underline underline-offset-4">{children}</Link>])}
          </p>
        </form>
      </Form>

      <div className="text-center text-sm text-muted-foreground">
        {t.rich("Already have an account? <0>Sign in</0>", [(children) => <Link href="/sign-in" className="inline-block px-1 py-3 text-foreground underline underline-offset-4">{children}</Link>])}
      </div>
    </div>
  );
}
