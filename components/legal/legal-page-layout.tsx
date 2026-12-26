import { MarketingShell } from "@/components/marketing/shell";
import { useT } from "#i18n";

type LegalPageLayoutProps = {
  title: string;
  lastUpdated: string;
  toc?: { id: string; label: string }[];
  children: React.ReactNode;
};

export function LegalPageLayout({
  title,
  lastUpdated,
  toc = [],
  children,
}: LegalPageLayoutProps) {
  const t = useT();
  return (
    <MarketingShell>
      <main className="mx-auto max-w-5xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 pt-8 lg:flex-row lg:gap-12">
          {/* Table of Contents - Desktop */}
          {toc.length > 0 && (<aside className="hidden shrink-0 lg:block lg:w-56">
              <nav className="sticky top-24">
                <p className="mb-3 text-base font-semibold text-muted-foreground">
                  {t("On this page")}
                </p>
                <ul className="space-y-2">
                  {toc.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className="block text-[15px] text-muted-foreground underline-offset-4 transition hover:text-foreground hover:underline"
                      >
                        {t(item.label)}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </aside>)}

          {/* Main content */}
          <article className="min-w-0 flex-1">
            <header className="mb-8">
              <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
                {t(title)}
              </h1>
              {t.locale === "ur" ? <p className="mt-2 text-[15px] text-muted-foreground">{t("This Urdu text is a translation for convenience. If the two differ, the English text applies.")}</p> : null}
              <p className="mt-2 text-[15px] text-muted-foreground">
                {t("Last updated: {0}", [lastUpdated])}
              </p>
            </header>

            <div className="space-y-5 [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-foreground [&_p]:text-foreground [&_p]:leading-relaxed [&_ul]:my-4 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:ps-6 [&_li]:text-foreground [&_li]:leading-relaxed [&_a]:text-brand-text [&_a]:underline-offset-4 hover:[&_a]:underline">
              {children}
            </div>
          </article>
        </div>
      </main>
    </MarketingShell>
  );
}
