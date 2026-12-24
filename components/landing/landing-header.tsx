"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { LogoTile } from "@/components/brand/logo";

const NAV_LINKS = [
  { href: "/#day", label: "How it works" },
  { href: "/#firm", label: "For firms" },
  { href: "/guides", label: "Legal guides" },
  { href: "/blog", label: "Blog" },
  { href: "/lawyers", label: "Find a lawyer" },
  { href: "/for-lawyers", label: "Get listed" },
];

export function LandingHeader() {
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
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" onClick={() => setOpen(false)}>
          <LogoTile className="h-10 w-10 ring-white/20" />
          <span className="text-lg font-bold tracking-tight">Lawyer Diary</span>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="inline-flex min-h-11 items-center whitespace-nowrap rounded-lg px-2 text-[15px] text-white/80 xl:px-3 transition-colors hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/sign-in"
            className="hidden min-h-11 items-center whitespace-nowrap rounded-lg px-3 text-[15px] font-medium text-white/90 hover:text-white sm:inline-flex"
          >
            Sign in
          </Link>
          <Link
            href="/sign-up"
            className="press inline-flex min-h-11 items-center whitespace-nowrap rounded-lg bg-brand px-4 text-[15px] font-semibold text-brand-navy hover:bg-[#ffa02e]"
          >
            Start free
          </Link>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-white lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-navigation"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </nav>
      <div aria-hidden="true" className="read-progress h-0.5 origin-left scale-x-0 bg-brand" />

      {open ? (
        <div id="mobile-navigation" className="absolute inset-x-0 top-full border-t border-white/10 bg-brand-navy px-4 pb-5 pt-2 shadow-2xl lg:hidden">
          {[...NAV_LINKS, { href: "/sign-in", label: "Sign in" }].map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="flex min-h-12 items-center border-b border-white/10 text-base font-medium text-white last:border-0"
              onClick={() => setOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </div>
      ) : null}
    </header>
  );
}
