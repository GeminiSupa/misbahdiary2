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
    <button
      type="button"
      onClick={share}
      className="press mt-8 inline-flex min-h-12 items-center gap-2 rounded-lg border border-border px-5 font-semibold hover:border-brand"
    >
      <Share2 className="h-5 w-5" aria-hidden />
      <span aria-live="polite">{copied ? t("Link copied") : t("Share this article")}</span>
    </button>
  );
}
