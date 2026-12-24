import { Suspense } from "react";
import { SignInForm } from "@/components/auth/sign-in-form";
import { useT } from "#i18n";
import { pageMetadata } from "@/lib/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Sign In" });

export default function SignInPage() {
  const t = useT();
  return (
    <div className="space-y-6">
      <Suspense
        fallback={
          <div className="space-y-3 text-center text-foreground">
            <h1 className="text-xl font-semibold">{t("Sign in")}</h1>
            <p className="text-sm text-muted-foreground">{t("Loading secure sign in…")}</p>
          </div>
        }
      >
        <SignInForm />
      </Suspense>
    </div>
  );
}
