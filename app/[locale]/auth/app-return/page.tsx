"use client";

import { useEffect } from "react";
import { LogoTile } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { APP_SCHEME } from "@/lib/app-mode";
import { useT } from "#i18n";

function appAddress(): string {
  const from = new URLSearchParams(window.location.search);
  const to = new URLSearchParams();
  for (const name of ["code", "next", "error"]) {
    const value = from.get(name);
    if (value) to.set(name, value);
  }
  return `${APP_SCHEME}://auth/callback?${to}`;
}

/**
 * Shown in the phone's browser after Google sign-in or an emailed link that was
 * asked for in the app. Passes the one-time code to the app. The code is useless
 * to any other app: completing the sign-in also needs the key kept in ours.
 */
export default function AppReturnPage() {
  const t = useT();

  useEffect(() => {
    window.location.replace(appAddress());
  }, []);

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-brand-navy px-4 text-center text-white">
      <LogoTile className="h-14 w-14" />
      <h1 className="text-lg font-semibold">{t("Go back to the app to finish signing in")}</h1>
      <Button type="button" onClick={() => window.location.assign(appAddress())}>{t("Open the app")}</Button>
    </div>
  );
}
