"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import type { Locale } from "@/lib/i18n/config";

const UrduProvider = dynamic(() => import("@/lib/i18n/urdu-provider"));

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return locale === "ur" ? <UrduProvider>{children}</UrduProvider> : children;
}
