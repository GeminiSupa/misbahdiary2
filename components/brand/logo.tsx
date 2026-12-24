import { BRAND_COLORS, BRAND_MARK_PATHS, BRAND_MARK_VIEWBOX } from "@/lib/brand-mark";
import { SITE_NAME } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { useT } from "#i18n";

type LogoMarkProps = {
  className?: string;
  /** "auto" follows the text colour, "light" is for dark backgrounds. */
  tone?: "auto" | "light";
};

/** The bare V mark. Decorative: pair it with visible text or an aria-label. */
export function LogoMark({ className, tone = "auto" }: LogoMarkProps) {
  const stem = tone === "light" ? BRAND_COLORS.white : "currentColor";
  return (
    <svg viewBox={BRAND_MARK_VIEWBOX} className={cn("h-8 w-auto shrink-0", className)} aria-hidden="true">
      <path fill={stem} d={BRAND_MARK_PATHS.leftStem} />
      <path fill={BRAND_COLORS.amber} d={BRAND_MARK_PATHS.rightStem} />
      <path fill={tone === "light" ? BRAND_COLORS.amber : stem} fillRule="evenodd" d={BRAND_MARK_PATHS.nib} />
      <path fill={BRAND_COLORS.orange} d={BRAND_MARK_PATHS.swoosh} />
    </svg>
  );
}

/** The mark on its navy app-icon tile. */
export function LogoTile({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[24%] bg-brand-navy ring-1 ring-white/10",
        className,
      )}
    >
      <LogoMark tone="light" className="h-auto w-[66%]" />
    </span>
  );
}

type LogoProps = {
  className?: string;
  tone?: "auto" | "light";
  /** Small line under the product name. */
  subtitle?: string;
};

/** Mark + product name. */
export function Logo({ className, tone = "auto", subtitle }: LogoProps) {
  const t = useT();
  return (
    <span className={cn("inline-flex min-w-0 items-center gap-2.5", className)}>
      <LogoTile className="h-9 w-9" />
      <span className="min-w-0 leading-tight">
        <span className={cn("block truncate text-sm font-bold", tone === "light" ? "text-white" : "text-foreground")}>
          {SITE_NAME}
        </span>
        {subtitle ? (<span className={cn("block truncate text-xs", tone === "light" ? "text-white/65" : "text-muted-foreground")}>
            {t(subtitle)}
          </span>) : null}
      </span>
    </span>
  );
}
