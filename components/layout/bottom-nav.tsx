"use client";

import { useState } from "react";
import Link from "@/components/i18n/link";
import { usePathname } from "next/navigation";
import { MoreHorizontal } from "lucide-react";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { LanguageSwitch } from "@/components/i18n/language-switch";
import { adminNav, isNavActive, mainNav, supportNav, workNav } from "@/components/layout/nav-items";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useT } from "#i18n";

/** Thumb-reachable tab bar. The four daily sections, everything else under "More". */
export function BottomNav({ isSuperAdmin, hidden }: { isSuperAdmin: boolean; hidden: string[] }) {
  const t = useT();
  const moreItems = [...(isSuperAdmin ? adminNav : []), ...workNav.filter((item) => !hidden.includes(item.href)), ...supportNav];
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const moreActive = moreItems.some((item) => isNavActive(pathname, item.href));

  const tabClass = (active: boolean) =>
    cn(
      "relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 px-1 transition-colors",
      active ? "font-semibold text-foreground" : "font-medium text-muted-foreground",
    );
  const marker = <span className="absolute inset-x-5 top-0 h-[3px] rounded-b-full bg-brand" aria-hidden />;

  return (
    <>
      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] lg:hidden print:hidden"
        aria-label={t("Main navigation")}
      >
        <div className="mx-auto flex h-16 max-w-xl items-stretch">
          {mainNav.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={tabClass(active)}
              >
                {active ? marker : null}
                <Icon className="h-[22px] w-[22px]" aria-hidden />
                <span className="w-full truncate text-center text-xs">
                  {item.href === "/dashboard" ? t("Home") : t(item.label)}
                </span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={moreOpen}
            className={tabClass(moreActive)}
          >
            {moreActive ? marker : null}
            <MoreHorizontal className="h-[22px] w-[22px]" aria-hidden />
            <span className="w-full truncate text-center text-xs">{t("More")}</span>
          </button>
        </div>
      </nav>

      <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
        <SheetContent side="bottom" aria-describedby={undefined}>
          <SheetHeader>
            <SheetTitle>{t("More")}</SheetTitle>
          </SheetHeader>
          <ul className="grid grid-cols-3 gap-2">
            {moreItems.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMoreOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-[84px] flex-col items-center justify-center gap-2 rounded-xl border px-1 text-center text-[13px] font-medium leading-tight transition-colors",
                      active
                        ? "border-brand bg-brand-soft text-foreground"
                        : "border-border bg-card text-foreground active:bg-muted",
                    )}
                  >
                    <Icon className={cn("h-5 w-5", active ? "text-brand-text" : "text-muted-foreground")} aria-hidden />
                    {t(item.label)}
                  </Link>
                </li>
              );
            })}
          </ul>
          <LanguageSwitch signedIn className="mt-3 w-full justify-center border border-border" />
          <SignOutButton variant="outline" className="mt-2 w-full" />
        </SheetContent>
      </Sheet>
    </>
  );
}
