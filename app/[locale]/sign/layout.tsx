import type { Metadata, Viewport } from "next";
import { LogoTile } from "@/components/brand/logo";
import { LanguageSwitch } from "@/components/i18n/language-switch";
import { useT } from "#i18n";

// The address is the key: keep it out of search and out of other sites' logs.
export const metadata: Metadata = { robots: { index: false, follow: false }, referrer: "no-referrer" };
export const viewport: Viewport = { themeColor: "#0b1b33" };

export default function PrivateLinkLayout({ children }: { children: React.ReactNode }) {
  const t = useT();
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="border-b border-border bg-card print:hidden">
        <div className="mx-auto flex h-16 max-w-2xl items-center justify-between px-4 sm:px-6">
          <span className="flex items-center gap-2.5 font-bold"><LogoTile className="h-9 w-9" />{t("Lawyer Diary")}</span>
          <LanguageSwitch />
        </div>
      </header>
      <main className="mx-auto max-w-2xl space-y-5 px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
