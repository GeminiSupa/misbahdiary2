"use client";

import Link from "@/components/i18n/link";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { LanguageSwitch } from "@/components/i18n/language-switch";
import { LogoTile } from "@/components/brand/logo";
import { useT } from "#i18n";

const NAV_LINKS = [
  { href: "/#day", label: "How it works" },
  { href: "/features", label: "Features" },
  { href: "/security", label: "Security" },
  { href: "/guides", label: "Legal guides", wideOnly: true },
  { href: "/blog", label: "Blog" },
  { href: "/lawyers", label: "Find a lawyer" },
  { href: "/for-lawyers", label: "Get listed" },
];

export function LandingHeader() {
  const t = useT();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 bg-brand-navy pt-[env(safe-area-inset-top)] text-white">
      <nav aria-label={t("Main")} className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-1 px-3 sm:gap-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label={t("Lawyer Diary home")} onClick={() => setOpen(false)}>
          <LogoTile className="h-10 w-10 ring-white/20" />
          <span className="hidden text-lg font-bold tracking-tight min-[480px]:inline">{t("Lawyer Diary")}</span>
        </Link>

        <div className="hidden items-center gap-1 lg:flex rtl:lg:hidden rtl:xl:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className={`${link.wideOnly ? "hidden xl:inline-flex" : "inline-flex"} min-h-11 items-center whitespace-nowrap rounded-lg px-2 text-[15px] text-white/80 xl:px-3 transition-colors hover:text-white`}
            >
              {t(link.label)}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <LanguageSwitch className="px-1.5 text-white/90 hover:text-white sm:px-2.5" />
          <Link
            href="/sign-in"
            className="hidden min-h-11 items-center whitespace-nowrap rounded-lg px-3 text-[15px] font-medium text-white/90 hover:text-white sm:inline-flex"
          >
            {t("Sign in")}
          </Link>
          <Link
            href="/sign-up"
            className="press inline-flex min-h-11 items-center whitespace-nowrap rounded-lg bg-brand px-3.5 text-[15px] sm:px-4 font-semibold text-brand-navy hover:bg-[#ffa02e]"
          >
            {t("Start free")}
          </Link>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-white lg:hidden rtl:lg:flex rtl:xl:hidden"
            aria-label={open ? t("Close menu") : t("Open menu")}
            aria-expanded={open}
            aria-controls="mobile-navigation"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </nav>
      <div aria-hidden="true" className="read-progress h-0.5 origin-left rtl:origin-right scale-x-0 bg-brand" />

      {open ? (<div id="mobile-navigation" className="absolute inset-x-0 top-full border-t border-white/10 bg-brand-navy px-4 pb-5 pt-2 shadow-2xl lg:hidden rtl:lg:block rtl:xl:hidden">
          {[...NAV_LINKS, { href: "/sign-in", label: "Sign in" }].map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="flex min-h-12 items-center border-b border-white/10 text-base font-medium text-white last:border-0"
              onClick={() => setOpen(false)}
            >
              {t(link.label)}
            </Link>
          ))}
        </div>) : null}
    </header>
  );
}
