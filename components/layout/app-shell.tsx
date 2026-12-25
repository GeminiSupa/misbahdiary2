import type { ReactNode } from "react";
import Link from "@/components/i18n/link";
import { Search } from "lucide-react";
import { Logo, LogoTile } from "@/components/brand/logo";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import { LanguageSwitch } from "@/components/i18n/language-switch";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { BottomNav } from "@/components/layout/bottom-nav";
import { TimerChip, type RunningTimer } from "@/components/time/timer-buttons";
import { Button } from "@/components/ui/button";
import { SITE_NAME } from "@/lib/seo";
import { useT } from "#i18n";

type NotificationSummary = {
  id: string;
  title: string;
  message?: string | null;
  link?: string | null;
  createdAt: string;
  readAt?: string | null;
};

type AppShellProps = {
  firmName?: string | null;
  isSuperAdmin?: boolean;
  notifications: NotificationSummary[];
  timer?: RunningTimer | null;
  /** Pages the firm's plan does not include. */
  hidden?: string[];
  children: ReactNode;
};

export function AppShell({ firmName, isSuperAdmin = false, notifications, timer, hidden = [], children }: AppShellProps) {
  const t = useT();
  const practice = firmName ?? "Your practice";

  return (
    <div className="sap-shell flex">
      <a
        href="#main"
        className="sr-only z-[60] rounded-lg bg-primary px-4 py-3 text-primary-foreground focus:not-sr-only focus:fixed focus:start-3 focus:top-3"
      >
        {t("Skip to content")}
      </a>

      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-e border-sidebar-border bg-sidebar lg:flex print:hidden">
        <Link href="/dashboard" className="flex h-16 shrink-0 items-center border-b border-sidebar-border px-4">
          <Logo tone="light" subtitle={practice} />
        </Link>
        <div className="min-h-0 flex-1 overflow-y-auto [color-scheme:dark] [scrollbar-width:thin]">
          <SidebarNav isSuperAdmin={isSuperAdmin} hidden={hidden} />
        </div>
        <div className="shrink-0 border-t border-sidebar-border p-3">
          <SignOutButton
            variant="ghost"
            className="w-full justify-start px-3 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          />
        </div>
      </aside>

      {/* min-w-0 lets this column shrink; without it wide children widen the whole page. */}
      <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
        <header className="sap-shell-bar print:hidden">
          <div className="sap-container flex h-14 items-center gap-2 lg:h-16">
            <Link href="/dashboard" className="flex min-w-0 flex-1 items-center gap-2.5 lg:hidden">
              <LogoTile className="h-9 w-9" />
              <span className="min-w-0 leading-tight">
                <span className="block truncate text-sm font-semibold">{practice}</span>
                <span className="block truncate text-xs text-muted-foreground">{SITE_NAME}</span>
              </span>
            </Link>

            <form action="/search" role="search" className="relative hidden max-w-xl flex-1 lg:block">
              <Search
                className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <input
                type="search"
                name="q"
                aria-label={t("Search matters, clients, and invoices")}
                placeholder={t("Search matters, clients, invoices…")}
                className="h-10 w-full rounded-lg border border-border bg-background ps-9 pe-3 text-sm outline-none transition-colors focus:border-ring focus:ring-2 focus:ring-ring/25"
              />
            </form>

            <div className="ms-auto flex shrink-0 items-center gap-0.5">
              {timer ? <TimerChip timer={timer} /> : null}
              <Button asChild variant="ghost" size="icon" className="lg:hidden">
                <Link href="/search" aria-label={t("Search")}>
                  <Search />
                </Link>
              </Button>
              <LanguageSwitch signedIn className="hidden hover:bg-muted sm:inline-flex" />
              <ThemeToggle />
              <NotificationBell notifications={notifications} />
            </div>
          </div>
        </header>

        <main id="main" className="flex-1 pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-8 print:pb-0">
          <div className="sap-container py-4 lg:py-6">{children}</div>
        </main>
      </div>

      <BottomNav isSuperAdmin={isSuperAdmin} hidden={hidden} />
    </div>
  );
}
