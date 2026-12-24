"use client";

import * as React from "react";
import { ChevronRight, Home } from "lucide-react";
import Link from "@/components/i18n/link";
import { cn } from "@/lib/utils";
import { useT } from "#i18n";

type BreadcrumbItem = {
  label: string;
  href?: string;
};

type BreadcrumbProps = {
  items: BreadcrumbItem[];
  className?: string;
};

export function Breadcrumb({ items, className }: BreadcrumbProps) {
  const t = useT();
  return (
    <nav
      aria-label={t("Breadcrumb")}
      className={cn("flex items-center gap-1.5 text-sm text-muted-foreground", className)}
    >
      <Link
        href="/dashboard"
        className="flex items-center gap-1 hover:text-foreground transition-colors min-h-[44px] sm:min-h-[40px] px-2 -ms-2"
        aria-label={t("Home")}
      >
        <Home className="h-4 w-4" />
        <span className="sr-only sm:not-sr-only sm:ms-1">{t("Home")}</span>
      </Link>
      {items.map((item, index) => (
        <React.Fragment key={index}>
          <ChevronRight className="h-4 w-4 flex-shrink-0" />
          {item.href ? (<Link
              href={item.href}
              className="hover:text-foreground transition-colors truncate min-h-[44px] sm:min-h-[40px] px-2 -mx-2 flex items-center"
            >
              {t(item.label)}
            </Link>) : (<span className="text-foreground font-medium truncate">{t(item.label)}</span>)}
        </React.Fragment>
      ))}
    </nav>
  );
}
