"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useSupabase } from "@/components/providers/supabase-provider";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
        <h1 className="text-2xl font-bold">{isCreate ? "Create your password" : "Choose a new password"}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {isCreate
            ? "Your email is confirmed. Choose a password to finish setting up your account."
            : "Use at least 8 characters."}
        </p>
      </div>

      {error ? (
        <Alert variant="destructive">
          <AlertTitle>Unable to save password</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      {complete ? (
        <Alert className="border-success/40 bg-success-soft">
          <AlertTitle>Password updated</AlertTitle>
          <AlertDescription>
            You&apos;ve been signed out on other devices.{" "}
            <Link href={nextPath} className="inline-block py-2 underline underline-offset-4">
              Continue to your dashboard
            </Link>
          </AlertDescription>
        </Alert>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="new-password">
              {isCreate ? "Password" : "New password"}
            </Label>
            <div className="relative">
              <Input
                id="new-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                minLength={8}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="pr-12"
               
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-muted-foreground hover:text-foreground"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm-password">
              Confirm password
            </Label>
            <Input
              id="confirm-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Type it again"
              minLength={8}
              required
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
             
            />
          </div>
          <Button type="submit" disabled={pending || !supabase} className="w-full">
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {isCreate ? "Save password and continue" : "Update password"}
          </Button>
        </form>
      )}

      {isCreate ? null : (
        <p className="text-center text-sm text-muted-foreground">
          <Link href="/sign-in" className="inline-block py-2 underline underline-offset-4">
            Back to sign in
          </Link>
        </p>
      )}
    </div>
  );
}
