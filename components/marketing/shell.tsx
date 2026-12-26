import type { ReactNode } from "react";
import "@/components/landing/landing.css";
import { landingFont } from "@/components/landing/font";
import { LandingFooter } from "@/components/landing/landing-footer";
import { LandingHeader } from "@/components/landing/landing-header";
import { cn } from "@/lib/utils";

/** Menu, brand colours and footer for a public page, the same as on the home page. */
export function MarketingShell({ children, whatsapp }: { children: ReactNode; whatsapp?: boolean }) {
  return (
    <div className={cn(landingFont.variable, "landing min-h-dvh text-base")}>
      <LandingHeader />
      {children}
      <LandingFooter whatsapp={whatsapp} />
    </div>
  );
}
