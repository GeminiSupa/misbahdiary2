"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LogoTile } from "@/components/brand/logo";
import { getBrowserClient } from "@/lib/supabase/client";
import { getLinkedPortalClientId } from "@/lib/supabase/portal-link";
import { safeInternalPath } from "@/lib/auth/safe-redirect";

function safeNextPath(next: string | null): string {
  return safeInternalPath(next, "/dashboard");
}

const SESSION_RETRIES = [0, 50, 150, 300, 500];

function AuthCallbackHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryKey = searchParams.toString();

  useEffect(() => {
    let cancelled = false;

    const waitForSession = async () => {
      const supabase = getBrowserClient();
      for (const ms of SESSION_RETRIES) {
        if (ms > 0) {
          await new Promise((r) => setTimeout(r, ms));
        }
        const { data } = await supabase.auth.getSession();
        if (data.session) {
          return data.session;
        }
      }
      return null;
    };

    const complete = async () => {
      const params = new URLSearchParams(queryKey);
      const next = safeNextPath(params.get("next"));
      const isClientPortalDest = next.startsWith("/client");

      const failToSignIn = () => {
        if (isClientPortalDest) {
          router.replace("/client-login?error=link-expired");
        } else {
          router.replace("/sign-in?error=link-expired");
        }
      };

      const hashRaw = typeof window !== "undefined" ? window.location.hash.replace(/^#/, "") : "";
      const hashParams = new URLSearchParams(hashRaw);
      if (hashParams.get("error") || hashParams.get("error_code")) {
        failToSignIn();
        return;
      }

      const code = params.get("code");
      const oauthError = params.get("error");
      const oauthErrorDesc = params.get("error_description");

      if (oauthError) {
        if (isClientPortalDest) {
          router.replace("/client-login?error=link-expired");
        } else {
          // Pass a fixed code, never the provider's text, to the sign-in page.
          console.warn("Auth callback error:", oauthErrorDesc || oauthError);
          router.replace("/sign-in?error=oauth-failed");
        }
        return;
      }

      try {
        const supabase = getBrowserClient();

        if (code) {
          const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
          if (exchangeError) {
            if (!cancelled) {
              failToSignIn();
            }
            return;
          }
        }

        const session = await waitForSession();
        if (!session) {
          if (!cancelled) {
            failToSignIn();
          }
          return;
        }

        const {
          data: { user: sessionUser },
        } = await supabase.auth.getUser();
        let destination = next;
        if (sessionUser) {
          const portalClient = await getLinkedPortalClientId(supabase);
          if (portalClient && !next.startsWith("/client")) {
            destination = "/client/dashboard";
          }
        }

        router.replace(destination);
        router.refresh();
      } catch {
        if (!cancelled) {
          failToSignIn();
        }
      }
    };

    void complete();
    return () => {
      cancelled = true;
    };
  }, [router, queryKey]);

  return <SigningIn />;
}

function SigningIn() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-brand-navy px-4 text-white" role="status">
      <LogoTile className="h-14 w-14" />
      <p className="text-lg font-semibold">Signing you in…</p>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <SigningIn />
      }
    >
      <AuthCallbackHandler />
    </Suspense>
  );
}
