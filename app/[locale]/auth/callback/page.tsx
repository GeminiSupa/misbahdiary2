"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { LogoTile } from "@/components/brand/logo";
import { getBrowserClient } from "@/lib/supabase/client";
import { getLinkedPortalClientId } from "@/lib/supabase/portal-link";
import { safeInternalPath } from "@/lib/auth/safe-redirect";
import type { Database } from "@/lib/supabase/database.types";
import { useT } from "#i18n";

type Failure = "link-expired" | "oauth-failed" | "sign-in-incomplete";

/**
 * Turns the address Supabase sent the visitor back to into a session.
 * Returns null on success, or the reason it failed.
 *
 * - `?code=`: Google, password reset and emailed sign-in links. The Supabase
 *   client uses the code by itself while starting up and then removes it from
 *   the address. Codes work once, so it must not be exchanged a second time.
 * - `#access_token=`: sign-up confirmation and client portal links, which are
 *   made on the server. The client refuses these in PKCE mode, so the session
 *   is set here.
 */
async function establishSession(supabase: SupabaseClient<Database>): Promise<Failure | null> {
  const query = new URLSearchParams(window.location.search);
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));

  if (hash.get("error") || hash.get("error_code")) return "link-expired";
  if (query.get("error")) {
    console.warn("Auth callback error:", query.get("error_description") || query.get("error"));
    return "oauth-failed";
  }

  const { error: startError } = await supabase.auth.initialize();

  const accessToken = hash.get("access_token");
  const refreshToken = hash.get("refresh_token");
  if (accessToken && refreshToken) {
    const { error } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
    // Keep the tokens out of the browser history.
    window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    return error ? "link-expired" : null;
  }

  // A code that is still in the address was not accepted. Stop here, so an older
  // session in this browser is not mistaken for the one being signed in to.
  if (new URLSearchParams(window.location.search).has("code")) {
    console.warn("Auth callback error:", startError?.message ?? "sign-in was started in another browser");
    return "sign-in-incomplete";
  }

  const { data } = await supabase.auth.getSession();
  return data.session ? null : "link-expired";
}

export default function AuthCallbackPage() {
  const t = useT();
  const router = useRouter();

  useEffect(() => {
    const complete = async () => {
      const next = safeInternalPath(new URLSearchParams(window.location.search).get("next"), "/dashboard");
      const toClientPortal = next.startsWith("/client");

      let failure: Failure | null;
      let destination = next;
      try {
        const supabase = getBrowserClient();
        failure = await establishSession(supabase);
        if (!failure && !toClientPortal && (await getLinkedPortalClientId(supabase))) {
          destination = "/client/dashboard";
        }
      } catch (error) {
        console.error("Auth callback failed:", error);
        failure = "sign-in-incomplete";
      }

      if (failure) {
        router.replace(toClientPortal ? "/client-login?error=link-expired" : `/sign-in?error=${failure}`);
        return;
      }
      router.replace(destination);
      router.refresh();
    };

    void complete();
  }, [router]);

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-brand-navy px-4 text-white" role="status">
      <LogoTile className="h-14 w-14" />
      <p className="text-lg font-semibold">{t("Signing you in…")}</p>
    </div>
  );
}
