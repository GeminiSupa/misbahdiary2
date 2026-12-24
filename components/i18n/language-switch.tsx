"use client";

import { Languages } from "lucide-react";
import { useTransition } from "react";
import { saveLanguage } from "@/lib/i18n/actions";
import { LOCALE_COOKIE, hasUrduAddress, localizeHref, stripLocale, type Locale } from "@/lib/i18n/config";
import { useLocale } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

export function rememberLanguage(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
}

/** Opens the page the reader is on in the other language. */
export function openInLanguage(locale: Locale) {
  rememberLanguage(locale);
  const path = stripLocale(window.location.pathname);
  // A full load, because the font, the direction and every text on the page change.
  if (hasUrduAddress(path)) window.location.assign(localizeHref(path, locale) + window.location.search + window.location.hash);
  else window.location.reload();
}

export function LanguageSwitch({ className, signedIn = false }: { className?: string; signedIn?: boolean }) {
  const next: Locale = useLocale() === "ur" ? "en" : "ur";
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      lang={next}
      dir={next === "ur" ? "rtl" : "ltr"}
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          if (signedIn) await saveLanguage(next).catch(() => undefined);
          openInLanguage(next);
        })
      }
      className={cn("inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-sm font-medium disabled:opacity-60", className)}
    >
      <Languages className="h-4 w-4 shrink-0" aria-hidden />
      {next === "ur" ? "اردو" : "English"}
    </button>
  );
}
