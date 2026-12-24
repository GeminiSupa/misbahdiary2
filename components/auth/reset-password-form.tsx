"use client";

import { useState } from "react";
import Link from "@/components/i18n/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useSupabase } from "@/components/providers/supabase-provider";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useT } from "#i18n";

/**
 * mode "reset":  forgot-password flow.
 * mode "create": first password after confirming a new account's email.
 * Both sign out every other session afterwards, so anyone who knew an old
 * password (or pre-registered this email) loses access.
 */
export function ResetPasswordForm({
  mode = "reset",
  nextPath = "/dashboard",
}: {
  mode?: "reset" | "create";
  nextPath?: string;
}) {
  const t = useT();
  const router = useRouter();
  const { supabase } = useSupabase();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [complete, setComplete] = useState(false);
  const [pending, setPending] = useState(false);

  const isCreate = mode === "create";

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    if (!supabase) return;
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmation) {
      setError("Passwords do not match.");
      return;
    }

    setPending(true);
    const { error: updateError } = await supabase.auth.updateUser({
      password,
      data: { password_set: true },
    });

    if (updateError) {
      setPending(false);
      const missingSession = updateError.message.toLowerCase().includes("session");
      setError(
        missingSession
          ? "This link has expired. Request a new one from the sign-in page."
          : updateError.message || "Unable to save your password. Please try again.",
      );
      return;
    }

    // End every other session for this account.
    await supabase.auth.signOut({ scope: "others" });
    setPending(false);

    if (isCreate) {
      router.replace(nextPath);
      router.refresh();
      return;
    }
    setComplete(true);
  };

  return (
    <div className="space-y-6 text-foreground">
      <div>
        <h1 className="text-2xl font-bold">{isCreate ? t("Create your password") : t("Choose a new password")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {isCreate ? t("Your email is confirmed. Choose a password to finish setting up your account.") : t("Use at least 8 characters.")}
        </p>
      </div>

      {error ? (<Alert variant="destructive">
          <AlertTitle>{t("Unable to save password")}</AlertTitle>
          <AlertDescription>{t.msg(error)}</AlertDescription>
        </Alert>) : null}

      {complete ? (<Alert className="border-success/40 bg-success-soft">
          <AlertTitle>{t("Password updated")}</AlertTitle>
          <AlertDescription>
            {t.rich("You've been signed out on other devices. <0>Continue to your dashboard</0>", [(children) => <Link href={nextPath} className="inline-block py-2 underline underline-offset-4">{children}</Link>])}
          </AlertDescription>
        </Alert>) : (<form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="new-password">
              {isCreate ? t("Password") : t("New password")}
            </Label>
            <div className="relative">
              <Input
                id="new-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder={t("At least 8 characters")}
                minLength={8}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="pe-12"
               
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute inset-y-0 end-0 flex w-12 items-center justify-center text-muted-foreground hover:text-foreground"
                aria-label={showPassword ? t("Hide password") : t("Show password")}
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm-password">
              {t("Confirm password")}
            </Label>
            <Input
              id="confirm-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder={t("Type it again")}
              minLength={8}
              required
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
             
            />
          </div>
          <Button type="submit" disabled={pending || !supabase} className="w-full">
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {isCreate ? t("Save password and continue") : t("Update password")}
          </Button>
        </form>)}

      {isCreate ? null : (<p className="text-center text-sm text-muted-foreground">
          <Link href="/sign-in" className="inline-block py-2 underline underline-offset-4">
            {t("Back to sign in")}
          </Link>
        </p>)}
    </div>
  );
}
