import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useT } from "#i18n";

type AppPageShellProps = {
  children: ReactNode;
  className?: string;
};

export function AppPageShell({ children, className }: AppPageShellProps) {
  return <div className={cn("min-w-0 space-y-4 lg:space-y-5", className)}>{children}</div>;
}

type AppPageHeroProps = {
  icon: ReactNode;
  title: string;
  description?: string;
  actions?: ReactNode;
};

/** Standard page heading: title on the left, main action on the right (full width on phones). */
export function AppPageHero({ icon, title, description, actions }: AppPageHeroProps) {
  const t = useT();
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-3">
        <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-text sm:flex [&_svg]:h-5 [&_svg]:w-5">
          {icon}
        </div>
        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">{t(title)}</h1>
          {description ? <p className="mt-0.5 text-sm text-muted-foreground">{t(description)}</p> : null}
        </div>
      </div>
      {actions ? <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:items-center">{actions}</div> : null}
    </div>
  );
}

export function AppPageSection({
  children,
  variant = "default",
  id,
  className,
}: {
  children: ReactNode;
  /** "muted" drops the card frame, for content that already brings its own cards. */
  variant?: "default" | "muted";
  id?: string;
  className?: string;
}) {
  return (
    <section
      id={id}
      className={cn(
        "min-w-0",
        variant === "default" && "rounded-xl border border-border bg-card p-4 sm:p-5",
        className,
      )}
    >
      {children}
    </section>
  );
}
