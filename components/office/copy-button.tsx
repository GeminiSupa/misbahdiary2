"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "#i18n";

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const t = useT();
  const [copied, setCopied] = useState(false);
  return (
    <Button type="button" variant="outline" size="sm" onClick={() => navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }, () => window.prompt(t("Copy this"), text))}>
      {copied ? <Check /> : <Copy />}<span aria-live="polite">{copied ? t("Copied") : t(label)}</span>
    </Button>
  );
}
