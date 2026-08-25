import { Suspense } from "react";
import { SignInForm } from "@/components/auth/sign-in-form";

export default function SignInPage() {
  return (
    <div className="space-y-6">
      <Suspense
        fallback={
          <div className="space-y-3 text-center text-white">
            <h1 className="text-xl font-semibold">Sign in</h1>
            <p className="text-sm text-white/60">Loading secure sign in…</p>
          </div>
        }
      >
        <SignInForm />
      </Suspense>
    </div>
  );
}

