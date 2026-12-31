import { LogoTile } from "@/components/brand/logo";
import { ClientPortalNav } from "@/components/client/client-portal-nav";
import { pageMetadata } from "@/lib/i18n/metadata";
import { useT } from "#i18n";

export const generateMetadata = pageMetadata({ title: "Client portal", robots: { index: false, follow: false, nocache: true } });

export default function ClientPortalLayout({ children }: { children: React.ReactNode }) {
  const t = useT();
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="sticky top-0 z-10 border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-2 px-4 py-1">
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
