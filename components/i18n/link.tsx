"use client";

import NextLink from "next/link";
import { forwardRef, type ComponentProps } from "react";
import { localizeHref } from "@/lib/i18n/config";
import { useLocale } from "@/lib/i18n/client";

/** next/link that keeps Urdu readers, and search engines, on the Urdu address. */
const Link = forwardRef<HTMLAnchorElement, ComponentProps<typeof NextLink>>(function Link({ href, ...props }, ref) {
  const locale = useLocale();
  return <NextLink ref={ref} href={typeof href === "string" ? localizeHref(href, locale) : href} {...props} />;
});

export default Link;
