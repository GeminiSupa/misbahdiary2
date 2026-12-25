import Link from "@/components/i18n/link";
import { LogoTile } from "@/components/brand/logo";
import { BlogHeaderActions } from "@/components/blog/blog-header-actions";
import { useT } from "#i18n";

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = useT();
  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-40 border-b border-black/10 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3 sm:px-6 sm:py-4">
          <Link
            href="/"
            className="flex min-h-[44px] min-w-[44px] items-center whitespace-nowrap text-sm font-medium text-black/80 transition hover:text-black"
          >
            {t("← Lawyer Diary")}
          </Link>
          <Link href="/blog" className="hidden shrink-0 sm:block" aria-label={t("Blog home")}>
            <LogoTile className="h-9 w-9" />
          </Link>
          <BlogHeaderActions />
        </div>
      </header>
      {children}
    </div>
  );
}
