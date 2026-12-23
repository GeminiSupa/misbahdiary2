"use client";

import { useState } from "react";
import Link from "next/link";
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
import { Loader2, MailCheck } from "lucide-react";
import { TURNSTILE_SITE_KEY, TurnstileWidget } from "@/components/security/turnstile-widget";

const signUpSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  fullName: z.string().trim().min(2, "Enter your full name").max(120, "Name is too long"),
});

type SignUpValues = z.infer<typeof signUpSchema>;

export function SignUpForm() {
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
          <h1 className="text-2xl font-bold tracking-tight">Check your email</h1>
          <p className="mt-3 text-sm text-muted-foreground sm:text-base">
            We sent a link to <span className="font-semibold text-foreground">{sentTo}</span>. Open it to confirm your
            email and choose your password.
          </p>
          <p className="mt-3 text-sm text-muted-foreground">
            Not there after a few minutes? Check your spam folder, or submit the form again with the same email to
            get a fresh link.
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
          Use a different email
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Create account</h1>
        <p className="mt-2 text-sm text-muted-foreground sm:text-base">
          Start managing cases, clients, and hearings. Lawyer Diary is free to use.
        </p>
      </div>

      {error ? (
        <Alert variant="destructive">
          <AlertTitle>Unable to sign up</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSignUp)} className="space-y-5">
          <FormField
            control={form.control}
            name="fullName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Full name</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Adv. Ayesha Khan" autoComplete="name" />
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
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="email"
                    inputMode="email"
                    placeholder="you@lawfirm.pk"
                    autoComplete="email"
                   
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <p className="text-sm text-muted-foreground">
            You&apos;ll choose your password after confirming your email.
          </p>

          <TurnstileWidget onToken={setCaptchaToken} resetKey={captchaResetKey} className="min-h-[65px] w-full" />

          <Button
            type="submit"
            className="w-full"
            disabled={isSubmitting || (captchaRequired && !captchaToken)}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                <span>Sending link...</span>
              </>
            ) : (
              <span>Create free account</span>
            )}
          </Button>

          <p className="text-center text-xs leading-relaxed text-muted-foreground">
            By creating an account you agree to our{" "}
            <Link href="/terms" className="inline-block py-1 text-muted-foreground underline underline-offset-4">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="inline-block py-1 text-muted-foreground underline underline-offset-4">
              Privacy Policy
            </Link>
            .
          </p>
        </form>
      </Form>

      <div className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/sign-in" className="inline-block px-1 py-3 text-foreground underline underline-offset-4">
          Sign in
        </Link>
      </div>
    </div>
  );
}
