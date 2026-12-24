import type { Metadata } from "next";

// The address of a conversation is its key: keep it out of search and out of other sites' logs.
export const metadata: Metadata = { robots: { index: false, follow: false }, referrer: "no-referrer" };

export { default } from "@/app/[locale]/lawyers/layout";
