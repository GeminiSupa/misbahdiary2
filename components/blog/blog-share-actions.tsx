"use client";

import { Share2 } from "lucide-react";
import { useCallback, useState } from "react";
import { useT } from "#i18n";

type Props = {
  url: string;
  title: string;
};

export function BlogShareActions({ url, title }: Props) {
  const t = useT();
  const [copied, setCopied] = useState(false);

  const share = useCallback(async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        /* user cancelled or share failed */
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  }, [title, url]);

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={share}
        className="flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 transition-all hover:border-teal-500/30 hover:bg-teal-600 hover:text-white"
        aria-label={copied ? t("Link copied") : t("Share or copy link")}
      >
        <Share2 className="h-6 w-6" />
      </button>
      {copied ? (<span className="text-xs font-semibold text-teal-600">{t("Copied")}</span>) : null}
    </div>
  );
}
