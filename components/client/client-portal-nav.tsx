"use client";

import Link from "@/components/i18n/link";
import { usePathname } from "next/navigation";
import { LanguageSwitch } from "@/components/i18n/language-switch";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { cn } from "@/lib/utils";
import { useT } from "#i18n";

const links = [
  { href: "/client/dashboard", label: "My case" },
  { href: "/client/messages", label: "Messages" },
];

export function ClientPortalNav() {
  const t = useT();
  const pathname = usePathname();

  return (
    <nav className="flex items-center gap-1 text-sm" aria-label={t("Client portal")}>
      {links.map((link) => {
        const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex min-h-[44px] items-center rounded-md px-3 font-medium transition-colors",
              active ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {t(link.label)}
          </Link>
        );
      })}
      <LanguageSwitch signedIn className="text-muted-foreground hover:text-foreground" />
      <SignOutButton
        variant="ghost"
        size="sm"
        className="min-h-[44px] px-3 text-muted-foreground hover:text-foreground"
      />
    </nav>
  );
}
