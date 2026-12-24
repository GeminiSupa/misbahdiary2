"use client";

import { useEffect } from "react";
import { openInLanguage, rememberLanguage } from "@/components/i18n/language-switch";
import { LOCALE_COOKIE } from "@/lib/i18n/config";

/** On a new device, opens the app in the language saved in the person's profile. */
export function LanguageSync({ saved }: { saved: string | null }) {
  useEffect(() => {
    if (document.cookie.split("; ").some((entry) => entry.startsWith(`${LOCALE_COOKIE}=`))) return;
    if (saved === "ur") openInLanguage("ur");
    else rememberLanguage("en");
  }, [saved]);
  return null;
}
