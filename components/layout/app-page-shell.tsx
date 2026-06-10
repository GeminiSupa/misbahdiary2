import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type AppPageShellProps = {
  children: ReactNode;
  className?: string;
};

export function AppPageShell({ children, className }: AppPageShellProps) {
  return (
    <div
      className={cn(
        "-mx-4 px-4 py-4 sm:-mx-6 sm:px-6 sm:py-6 lg:mx-0 lg:px-0",
        className,
      )}
    >
      <div className="space-y-3 sm:space-y-4 lg:px-4">{children}</div>
    </div>
  );
}

type AppPageHeroProps = {
  icon: ReactNode;
  title: string;
  description: string;
  actions?: ReactNode;
};

export function AppPageHero({ icon, title, description, actions }: AppPageHeroProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:rounded-[28px] sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            {icon}
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-base font-black tracking-tight text-foreground sm:text-lg">
              {title}
            </h1>
            <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{description}</p>
          </div>
        </div>
        {actions ? (
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-2">{actions}</div>
        ) : null}
      </div>
    </div>
  );
}

export function AppPageSection({
  children,
  variant = "default",
  id,
}: {
  children: ReactNode;
  variant?: "default" | "muted";
  id?: string;
}) {
  return (
    <div
      id={id}
      className={cn(
        "rounded-2xl border p-4 sm:rounded-[28px] sm:p-5",
        variant === "muted"
          ? "border-border/60 bg-muted/30"
          : "border-border bg-card shadow-sm",
      )}
    >
      {children}
    </div>
  );
}
