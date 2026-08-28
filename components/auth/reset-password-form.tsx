"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { useSupabase } from "@/components/providers/supabase-provider";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ResetPasswordForm() {
  const { supabase } = useSupabase();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [complete, setComplete] = useState(false);
  const [pending, setPending] = useState(false);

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
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setPending(false);
    if (updateError) {
      setError(updateError.message || "Unable to update your password. Request a new reset link.");
      return;
    }
    setComplete(true);
  };

  return (
    <div className="space-y-6 text-white">
      <div><h1 className="text-2xl font-bold">Choose a new password</h1><p className="mt-2 text-sm text-white/70">Use at least 8 characters.</p></div>
      {error ? <Alert variant="destructive"><AlertTitle>Unable to update password</AlertTitle><AlertDescription>{error}</AlertDescription></Alert> : null}
      {complete ? (
        <Alert className="border-emerald-500/50 bg-emerald-500/10"><AlertTitle>Password updated</AlertTitle><AlertDescription><Link href="/dashboard" className="underline underline-offset-4">Continue to your dashboard</Link></AlertDescription></Alert>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2"><Label htmlFor="new-password">New password</Label><Input id="new-password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} className="h-12 bg-white text-black" /></div>
          <div className="space-y-2"><Label htmlFor="confirm-password">Confirm password</Label><Input id="confirm-password" type="password" autoComplete="new-password" minLength={8} required value={confirmation} onChange={(event) => setConfirmation(event.target.value)} className="h-12 bg-white text-black" /></div>
          <Button type="submit" disabled={pending || !supabase} className="h-12 w-full">{pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}Update password</Button>
        </form>
      )}
      <p className="text-center text-sm text-white/70"><Link href="/sign-in" className="underline underline-offset-4">Back to sign in</Link></p>
    </div>
  );
}
