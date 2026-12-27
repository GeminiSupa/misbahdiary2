"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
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
import { useSupabase } from "@/components/providers/supabase-provider";
import { Eye, EyeOff, Loader2, Mail } from "lucide-react";
import { getLinkedPortalClientId } from "@/lib/supabase/portal-link";
import { authCallbackUrl } from "@/lib/app-mode";
import { safeInternalPath } from "@/lib/auth/safe-redirect";
import { authErrorMessage } from "@/lib/auth/error-messages";
import { useT } from "#i18n";

const credentialsSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

type CredentialsFormValues = z.infer<typeof credentialsSchema>;

/** Google OAuth + email OTP redirect; must be listed in Supabase Auth → Redirect URLs. */
function safeRedirectPath(value: string | null): string {
  return safeInternalPath(value, "/dashboard");
}

export function SignInForm() {
  const t = useT();
  const router = useRouter();
  const params = useSearchParams();
  const { supabase } = useSupabase();
  // Only known error codes are shown; the raw query text is never rendered.
  const [error, setError] = useState<string | null>(() => authErrorMessage(params.get("error")));
  const [info, setInfo] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSendingLink, setIsSendingLink] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const busy = !supabase || isSubmitting || isSendingLink;
  // The app's "I am a client" button. Only changes what is offered here: after
  // signing in, the account decides which side opens.
  const asClient = params.get("as") === "client";

  useEffect(() => {
    if (!supabase) {
      return;
    }

    const cleanupInvalidSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        return;
      }

      const { error: userError } = await supabase.auth.getUser();
      if (userError) {
        await supabase.auth.signOut();
      }
    };

    void cleanupInvalidSession();
  }, [supabase]);

  const form = useForm<CredentialsFormValues>({
    resolver: zodResolver(credentialsSchema),
    defaultValues: {
      email: params.get("email") ?? "",
      password: "",
    },
  });

  const handlePasswordSignIn = async (values: CredentialsFormValues) => {
    if (!supabase) {
      setError("Authentication service is not ready. Please try again.");
      return;
    }

    setError(null);
    setInfo(null);
    setIsSubmitting(true);

    try {
      const email = values.email.trim().toLowerCase();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password: values.password,
      });

      if (signInError) {
        // Handle specific error cases
        if (signInError.message.includes("fetch") || signInError.message.includes("network")) {
          setError("Unable to connect to the authentication server. Please check your internet connection and try again.");
        } else if (signInError.message.toLowerCase().includes("not confirmed")) {
          setError(
            "Please confirm your email first. Didn't get the email? Use Create account with the same email and we'll send a fresh link.",
          );
        } else if (signInError.message.toLowerCase().includes("banned")) {
          setError("This account is blocked. Please contact us.");
        } else {
          setError(signInError.message || "Failed to sign in. Please check your credentials.");
        }
        return;
      }

      const {
        data: { user: signedInUser },
      } = await supabase.auth.getUser();
      if (!signedInUser) {
        setError("Signed in but could not load your account. Please try again.");
        return;
      }

      const portalClient = await getLinkedPortalClientId(supabase);

      const redirectPath = safeInternalPath(params.get("redirect"), "");

      if (portalClient) {
        const dest = redirectPath.startsWith("/client/") ? redirectPath : "/client/dashboard";
        router.replace(dest);
        router.refresh();
        return;
      }

      if (asClient) {
        // Without this, a client whose portal is not open yet would be asked to create a law firm.
        await supabase.auth.signOut();
        setError("This is not a client portal account. Ask your lawyer to open the portal for this email, or use the lawyer sign-in.");
        return;
      }

      const dest = redirectPath && !redirectPath.startsWith("/client") ? redirectPath : "/dashboard";
      router.replace(dest);
      router.refresh();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to connect to the server. Please check your internet connection and try again.";
      
      // Check for common network errors
      if (errorMessage.includes("fetch") || errorMessage.includes("Failed to fetch")) {
        setError("Unable to connect to the authentication server. Please check your internet connection.");
      } else {
        setError(errorMessage);
      }
      console.error("Sign in error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMagicLink = async () => {
    if (!supabase) {
      setError("Authentication service is not ready. Please try again.");
      return;
    }

    if (!(await form.trigger("email"))) return;
    const email = form.getValues("email").trim().toLowerCase();
    const callbackUrl = authCallbackUrl(safeRedirectPath(params.get("redirect")));

    setError(null);
    setInfo(null);
    setIsSendingLink(true);

    try {
      const { error: magicError } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: callbackUrl,
          // Sign-in only: new accounts must go through /sign-up (rate limited,
          // CAPTCHA-protected). Otherwise this form creates accounts for any email.
          shouldCreateUser: false,
        },
      });

      if (magicError) {
        const msg = magicError.message.toLowerCase();
        if (msg.includes("signup") || msg.includes("not allowed") || msg.includes("not found")) {
          // Don't reveal whether the email has an account.
          setInfo("If an account exists for this email, a login link is on its way.");
          return;
        }
        setError(magicError.message || "Failed to send magic link. Please try again.");
        return;
      }

      setInfo("If an account exists for this email, a sign-in link is on its way.");
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to connect to the server. Please check your internet connection and try again.";
      setError(errorMessage);
      console.error("Magic link error:", err);
    } finally {
      setIsSendingLink(false);
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold tracking-tight">{asClient ? t("Client sign in") : t("Sign in")}</h1>

      {error ? (<Alert variant="destructive">
          <AlertTitle>{t("Unable to sign in")}</AlertTitle>
          <AlertDescription>{t.msg(error)}</AlertDescription>
        </Alert>) : null}

      {info ? (<Alert>
          <AlertTitle>{t("Check your email")}</AlertTitle>
          <AlertDescription>{info}</AlertDescription>
        </Alert>) : null}

      <Form {...form}>
        <form onSubmit={form.handleSubmit(handlePasswordSignIn)} className="space-y-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("Email")}</FormLabel>
                <FormControl>
                  <Input {...field} type="email" inputMode="email" placeholder={t(asClient ? "client@example.com" : "you@lawfirm.pk")} autoComplete="email" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center justify-between">
                  <FormLabel>{t("Password")}</FormLabel>
                  <Link href="/forgot-password" className="-my-2 py-2 text-sm font-medium text-primary hover:underline">
                    {t("Forgot password?")}
                  </Link>
                </div>
                <div className="relative">
                  <FormControl>
                    <Input
                      {...field}
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      className="pe-12"
                    />
                  </FormControl>
                  <button
                    type="button"
                    onClick={() => setShowPassword((shown) => !shown)}
                    className="absolute inset-y-0 end-0 flex w-12 items-center justify-center text-muted-foreground hover:text-foreground"
                    aria-label={showPassword ? t("Hide password") : t("Show password")}
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button type="submit" className="w-full" disabled={busy}>
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {isSubmitting ? t("Signing in…") : t("Sign in")}
          </Button>
        </form>
      </Form>

      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <span className="h-px flex-1 bg-border" aria-hidden />
        {t("or")}
        <span className="h-px flex-1 bg-border" aria-hidden />
      </div>

      <div className="space-y-2.5">
        <GoogleButton
          next={asClient ? "/client/dashboard" : params.get("redirect")}
          disabled={busy}
          onError={(message) => {
            setInfo(null);
            setError(message);
          }}
        />
        {/* Uses the email typed above. */}
        {asClient ? (
          <Button asChild variant="outline" className="w-full">
            <Link href="/client-login">
              <Mail className="h-5 w-5" />
              {t("Email me a sign-in link")}
            </Link>
          </Button>
        ) : (
          <Button type="button" variant="outline" onClick={handleMagicLink} disabled={busy} className="w-full">
            {isSendingLink ? <Loader2 className="h-5 w-5 animate-spin" /> : <Mail className="h-5 w-5" />}
            {t("Email me a sign-in link")}
          </Button>
        )}
      </div>

      <div className="border-t border-border pt-3 text-center text-sm text-muted-foreground">
        {asClient ? (
          <p>
            {t.rich("Are you a lawyer? <0>Lawyer sign in</0>", [(children) => <Link href="/sign-in" className="inline-block py-2 font-semibold text-primary hover:underline">{children}</Link>])}
          </p>
        ) : (<>
        <p>
          {t.rich("New here? <0>Create a free account</0>", [(children) => <Link href="/sign-up" className="inline-block py-2 font-semibold text-primary hover:underline">{children}</Link>])}
        </p>
        <p>
          {t.rich("Client of a law firm? <0>Open the client portal</0>", [(children) => <Link href="/client-login" className="inline-block py-2 font-semibold text-primary hover:underline">{children}</Link>])}
        </p>
        </>)}
      </div>
    </div>
  );
}
