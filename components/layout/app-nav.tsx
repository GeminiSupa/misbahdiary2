"use client";

import { useState } from "react";
import Link from "@/components/i18n/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { cn } from "@/lib/utils";
import { useT } from "#i18n";

const navItems = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/search", label: "Search" },
  { href: "/clients", label: "Clients" },
  { href: "/cases", label: "Cases" },
  { href: "/calendar", label: "Calendar" },
  { href: "/billing", label: "Billing" },
  { href: "/messages", label: "Messages" },
  { href: "/activity", label: "Activity" },
  { href: "/zakat-calculator", label: "Zakat Calculator" },
  { href: "/contact", label: "Contact" },
  { href: "/user-manual", label: "User Manual" },
  { href: "/settings", label: "Settings" },
];

export function AppNav() {
  const t = useT();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/dashboard") {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const closeMobile = () => setMobileOpen(false);

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => setMobileOpen((prev) => !prev)}
        aria-label={t("Toggle navigation")}
      >
        {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
      </Button>

      {mobileOpen ? (<div className="fixed inset-x-0 top-[60px] z-50 max-h-[calc(100vh-60px)] overflow-y-auto border-b border-border/80 bg-card/98 backdrop-blur-sm px-4 py-4 shadow-xl">
          <nav className="space-y-1.5">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMobile}
                className={cn(
                  "block rounded-xl px-4 py-3.5 min-h-[44px] text-base font-medium transition active:scale-[0.98] sm:text-sm sm:min-h-[40px]",
                  isActive(item.href)
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground active:bg-accent",
                )}
              >
                {t(item.label)}
              </Link>
            ))}
            <div className="mt-4 pt-4 border-t border-border">
              <SignOutButton
                variant="ghost"
                size="default"
                className="w-full justify-center sm:justify-start gap-2 min-h-[48px] px-4 py-3.5 text-base sm:text-sm rounded-xl text-destructive hover:bg-destructive/10 hover:text-destructive"
              />
            </div>
          </nav>
        </div>) : null}
    </div>
  );
}
