"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useT } from "#i18n";

/** Stays in reach at the bottom while a long list is scrolled. Above the phone's tab bar. */
export function BulkBar({ count, onClear, children }: { count: number; onClear: () => void; children: ReactNode }) {
  const t = useT();
  if (!count) return null;
  return (
    <div role="region" aria-label={t("Selected")} className="sticky bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-30 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-3 shadow-lg lg:bottom-4">
      <p className="me-auto font-semibold" aria-live="polite">{t("{0} selected", [count])}</p>
      {children}
      <Button type="button" variant="ghost" size="sm" onClick={onClear}>{t("Clear")}</Button>
    </div>
  );
}

export function PickBox({ label, checked, onChange, disabled }: { label: string; checked: boolean; onChange: (checked: boolean) => void; disabled?: boolean }) {
  return (
    <label className="-m-2 flex shrink-0 p-2">
      <span className="sr-only">{label}</span>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(event) => onChange(event.target.checked)} className="h-5 w-5 accent-primary disabled:opacity-40" />
    </label>
  );
}
