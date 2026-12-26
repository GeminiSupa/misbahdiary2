import Link from "@/components/i18n/link";
import { LogoTile } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { useT } from "#i18n";

const LINKS = [
  ["/lawyers", "Find a lawyer"],
  ["/guides", "Legal guides"],
  ["/features", "Features"],
  ["/blog", "Blog"],
] as const;

export default function NotFound() {
  const t = useT();
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background px-4 text-center">
      <LogoTile className="h-14 w-14" />
      <h1 className="text-2xl font-bold tracking-tight">{t("Page not found")}</h1>
      <p className="text-muted-foreground">{t("This page has moved or never existed.")}</p>
      <Button asChild className="mt-2">
        <Link href="/">{t("Go to the home page")}</Link>
      </Button>
      <nav aria-label={t("Other pages")}>
        <ul className="flex flex-wrap justify-center gap-x-6">
          {LINKS.map(([href, label]) => (
            <li key={href}>
              <Link href={href} className="inline-flex min-h-11 items-center font-medium underline underline-offset-4">{t(label)}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </main>
  );
}
