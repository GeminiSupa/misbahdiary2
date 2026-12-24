import type { Metadata } from "next";
import { LogoTile } from "@/components/brand/logo";
import { ClientPortalNav } from "@/components/client/client-portal-nav";
import { useT } from "#i18n";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function ClientPortalLayout({ children }: { children: React.ReactNode }) {
  const t = useT();
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="sticky top-0 z-10 border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-1">
          <span className="flex min-w-0 items-center gap-2 text-sm font-semibold">
            <LogoTile className="h-8 w-8" />
            <span className="hidden sm:inline">{t("Client portal")}</span>
          </span>
          <ClientPortalNav />
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
