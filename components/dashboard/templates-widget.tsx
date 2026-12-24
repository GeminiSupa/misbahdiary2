import Link from "@/components/i18n/link";
import { Building2, ChevronRight, Gavel, Scale, Users } from "lucide-react";
import { useT } from "#i18n";

const TEMPLATES = [
  { title: "Talaq notice", category: "Family", icon: Users, href: "/guides/how-to-file-divorce-pakistan#sample-talaq" },
  { title: "Khula petition", category: "Family", icon: Scale, href: "/guides/how-to-file-divorce-pakistan#sample-khula" },
  { title: "Bail application", category: "Criminal", icon: Gavel, href: "/guides/criminal-bail-application-pakistan" },
  { title: "Company registration", category: "Corporate", icon: Building2, href: "/secp-company-registration-pakistan" },
];

export function TemplatesWidget() {
  const t = useT();
  return (
    <section className="sap-card">
      <div className="flex items-center justify-between gap-3 px-4 pt-4 sm:px-5">
        <h2 className="text-base font-semibold sm:text-lg">{t("Templates and guides")}</h2>
        <Link href="/guides" className="py-2 text-sm font-semibold text-primary hover:underline">
          {t("See all")}
        </Link>
      </div>
      <ul className="mt-2 divide-y divide-border border-t border-border">
        {TEMPLATES.map(({ title, category, icon: Icon, href }) => (
          <li key={href}>
            <Link href={href} className="flex min-h-14 items-center gap-3 px-4 py-2.5 hover:bg-muted/60 sm:px-5">
              <Icon className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
              <span className="min-w-0 flex-1 truncate font-medium">{t(title)}</span>
              <span className="text-sm text-muted-foreground">{t(category)}</span>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
