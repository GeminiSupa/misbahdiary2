import { Suspense } from "react";
import type { Metadata } from "next";
import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata: Metadata = { title: "Sign In" };

export default function SignInPage() {
  return (
    <div className="space-y-6">
      <Suspense
        fallback={
          <div className="space-y-3 text-center text-foreground">
            <h1 className="text-xl font-semibold">Sign in</h1>
            <p className="text-sm text-muted-foreground">Loading secure sign in…</p>
          </div>
        }
      >
        <SignInForm />
      </Suspense>
    </div>
  );
}
