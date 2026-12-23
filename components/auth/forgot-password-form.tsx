"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { useSupabase } from "@/components/providers/supabase-provider";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ForgotPasswordForm() {
  const { supabase } = useSupabase();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase) return;
    setError(null);
    setPending(true);
    const callbackUrl = new URL("/auth/callback", window.location.origin);
    callbackUrl.searchParams.set("next", "/reset-password");
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      email.trim().toLowerCase(),
      { redirectTo: callbackUrl.toString() },
    );
    setPending(false);
    if (resetError) {
      setError(resetError.message || "Unable to send the password reset email.");
      return;
    }
    setSent(true);
  };

  return (
    <div className="space-y-6 text-foreground">
      <div>
        <h1 className="text-2xl font-bold">Reset your password</h1>
        <p className="mt-2 text-sm text-muted-foreground">We will email you a secure reset link.</p>
      </div>
      {error ? <Alert variant="destructive"><AlertTitle>Unable to send link</AlertTitle><AlertDescription>{error}</AlertDescription></Alert> : null}
      {sent ? <Alert className="border-success/40 bg-success-soft"><AlertTitle>Check your inbox</AlertTitle><AlertDescription>If an account exists for that email, a reset link has been sent.</AlertDescription></Alert> : null}
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="reset-email">Email</Label>
          <Input id="reset-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
        </div>
        <Button type="submit" disabled={pending || !supabase} className="w-full">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Email reset link
        </Button>
      </form>
      <p className="text-center text-sm text-muted-foreground"><Link href="/sign-in" className="underline underline-offset-4">Back to sign in</Link></p>
    </div>
  );
}
