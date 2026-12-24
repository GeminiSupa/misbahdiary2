import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useT } from "#i18n";

export const statTileClass =
  "sap-tile block h-full w-full p-3.5 text-start hover:border-ring/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-4";

/** Label, number and hint. Wrap in a link or button with statTileClass when it can be tapped. */
export function StatBody({ label, value, hint, tone }: { label: string; value: ReactNode; hint?: string; tone?: "danger" }) {
  const t = useT();
  return (
    <>
      <span className="block truncate text-xs font-medium text-muted-foreground sm:text-sm">{t(label)}</span>
      <span
        className={cn(
          "mt-1 block text-lg font-bold leading-tight tracking-tight tabular-nums [overflow-wrap:anywhere] sm:text-2xl",
          tone === "danger" && "text-destructive",
        )}
      >
        {value}
      </span>
      {hint ? <span className="mt-1 line-clamp-2 block text-xs text-muted-foreground">{t(hint)}</span> : null}
    </>
  );
}
