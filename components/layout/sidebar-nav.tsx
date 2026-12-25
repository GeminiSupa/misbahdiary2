"use client";

import Link from "@/components/i18n/link";
import { usePathname } from "next/navigation";
import { adminNav, isNavActive, mainNav, supportNav, workNav } from "@/components/layout/nav-items";
import { cn } from "@/lib/utils";
import { useT } from "#i18n";

const groups = [
  { label: "Practice", items: mainNav },
  { label: "Work", items: workNav },
  { label: "Support", items: supportNav },
];

export function SidebarNav({ isSuperAdmin, hidden }: { isSuperAdmin: boolean; hidden: string[] }) {
  const t = useT();
  const pathname = usePathname();

  return (
    <nav aria-label={t("Main navigation")} className="space-y-5 px-3 py-4">
      {(isSuperAdmin ? [{ label: "Platform", items: adminNav }, ...groups] : groups).map((group) => (
        <div key={group.label}>
          <p className="mb-1.5 px-3 text-xs font-medium text-sidebar-foreground/60">{t(group.label)}</p>
          <ul className="space-y-0.5">
            {group.items.filter((item) => !hidden.includes(item.href)).map((item) => {
              const Icon = item.icon;
              const active = isNavActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-sidebar-ring",
                      active
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
                    )}
                  >
                    <Icon className={cn("h-[18px] w-[18px] shrink-0", active && "text-sidebar-primary")} aria-hidden />
                    <span className="truncate">{t(item.label)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
