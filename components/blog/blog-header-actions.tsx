"use client";

import Link from "@/components/i18n/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { LanguageSwitch } from "@/components/i18n/language-switch";
import { useT } from "#i18n";

export function BlogHeaderActions() {
  const t = useT();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex items-center gap-2">
      <LanguageSwitch className="text-black/80 hover:bg-black/5" />
      <Link
        href="/sign-up"
        className="hidden min-h-[40px] items-center rounded-lg bg-[#f97316] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#ea580c] sm:inline-flex"
      >
        {t("Start Free")}
      </Link>
      <button
        type="button"
        onClick={() => setMobileMenuOpen((open) => !open)}
        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-black/70 transition hover:bg-black/5 sm:hidden"
        aria-label={mobileMenuOpen ? t("Close menu") : t("Open menu")}
        aria-expanded={mobileMenuOpen}
        aria-controls="blog-mobile-menu"
      >
        {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>
      {mobileMenuOpen && (<div
          id="blog-mobile-menu"
          className="absolute inset-x-0 top-full border-t border-black/10 bg-white px-4 py-4 shadow-lg sm:hidden"
        >
          <Link
            href="/sign-up"
            className="block w-full rounded-lg bg-[#f97316] py-3 text-center text-sm font-medium text-white transition hover:bg-[#ea580c]"
            onClick={() => setMobileMenuOpen(false)}
          >
            {t("Start Free")}
          </Link>
          <Link
            href="/"
            className="mt-2 block rounded-lg py-2 text-center text-sm text-black/80"
            onClick={() => setMobileMenuOpen(false)}
          >
            {t("Home")}
          </Link>
        </div>)}
    </div>
  );
}
