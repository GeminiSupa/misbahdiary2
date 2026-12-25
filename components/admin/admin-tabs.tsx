"use client";

import Link from "@/components/i18n/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useT } from "#i18n";

const TABS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/firms", label: "Firms" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/plans", label: "Plans" },
  { href: "/admin/payments", label: "Payments" },
  { href: "/admin/lawyers", label: "Listings" },
  { href: "/admin/notices", label: "Notices" },
  { href: "/admin/log", label: "Log" },
];

export function AdminTabs() {
  const t = useT();
  const pathname = usePathname();
  return (
    <nav aria-label={t("Super admin")} className="flex gap-1 overflow-x-auto border-b border-border pb-2">
      {TABS.map(({ href, label }) => {
        const active = href === "/admin" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex h-11 shrink-0 items-center rounded-lg px-3 text-sm font-medium sm:h-10",
              active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {t(label)}
          </Link>
        );
      })}
    </nav>
  );
}
