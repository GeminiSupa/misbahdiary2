import { BadgeCheck, ChevronRight, Search } from "lucide-react";
import Link from "@/components/i18n/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { EUROPE, US_STATES, countryName, type Region } from "@/lib/immigration/countries";
import { GUIDES } from "@/lib/immigration/guide";
import { FEE_OPTIONS, SERVICES, WORLD_LANGUAGES } from "@/lib/immigration/licences";
import { LISTINGS_PER_PAGE, type AbroadFilters, type AbroadListing } from "@/lib/server/lawyer-listings";
import { formatDate } from "@/lib/time";
import { useT } from "#i18n";

export type Search = AbroadFilters & { country?: string };

export function LawyerSearchForm({ region, filters }: { region: Region; filters: Search }) {
  const t = useT();
  const path = `/immigration-lawyers/${region}`;
  const select = (name: keyof Search, label: string, any: string, options: readonly (readonly [value: string, label: string])[]) => (
    <div className="space-y-1.5">
      <label htmlFor={`filter-${name}`} className="text-sm font-medium">{t(label)}</label>
      <NativeSelect id={`filter-${name}`} name={name} defaultValue={filters[name] ?? ""}>
        <option value="">{t(any)}</option>
        {options.map(([value, text]) => <option key={value} value={value}>{t(text)}</option>)}
      </NativeSelect>
    </div>
  );
  const same = (values: readonly string[]) => values.map((value) => [value, value] as const);
  const tick = (name: "detained" | "checked", label: string) => (
    <label className="flex min-h-11 items-center gap-3 text-sm font-medium">
      <input type="checkbox" name={name} value="1" defaultChecked={Boolean(filters[name])} className="h-5 w-5 accent-primary" />
      {t(label)}
    </label>
  );
  return (
    <form key={JSON.stringify(filters)} action={t.locale === "ur" ? `/ur${path}` : path} className="grid items-end gap-4 rounded-xl border border-border bg-card p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3">
      {region === "us" ? select("state", "State", "Any state", same(US_STATES)) : null}
      {region === "europe" ? select("country", "Country of the case", "Any country", EUROPE.map((c) => [c.code, c.name] as const)) : null}
      {region === "uk" ? (
        <div className="space-y-1.5">
          <label htmlFor="filter-city" className="text-sm font-medium">{t("City")}</label>
          <Input id="filter-city" name="city" maxLength={60} defaultValue={filters.city ?? ""} />
        </div>
      ) : null}
      {select("service", "What do you need?", "Any immigration case", same(SERVICES))}
      {select("language", "Language", "Any language", same(WORLD_LANGUAGES))}
      {select("fee", "How can you pay?", "Any fee", same(FEE_OPTIONS))}
      <div className="flex flex-col sm:flex-row sm:gap-6 lg:col-span-1 lg:flex-col lg:gap-0">
        {tick("detained", "Takes clients in detention")}
        {tick("checked", "Licence checked only")}
      </div>
      <div className="flex gap-2">
        <Button type="submit" className="flex-1"><Search className="h-4 w-4" />{" "}{t("Search")}</Button>
        {Object.values(filters).some(Boolean) ? <Button asChild variant="outline"><Link href={path}>{t("Clear")}</Link></Button> : null}
      </div>
    </form>
  );
}

export function LawyerResults({ region, filters, listings, total, failed, page }: { region: Region; filters: Search; listings: AbroadListing[]; total: number; failed: boolean; page: number }) {
  const t = useT();
  const filtered = Object.values(filters).some(Boolean);
  const pages = Math.ceil(total / LISTINGS_PER_PAGE);
  const pageHref = (target: number) => {
    const query = new URLSearchParams(Object.entries(filters).filter((entry): entry is [string, string] => Boolean(entry[1])));
    if (target > 1) query.set("page", String(target));
    return `/immigration-lawyers/${region}${query.size ? `?${query}` : ""}`;
  };

  if (!listings.length) {
    return (
      <section className="rounded-xl border border-border bg-card p-5 sm:p-8">
        <h2 className="text-lg font-semibold">{failed ? t("The directory is not available right now") : filtered ? t("No listed lawyer matches this search yet") : t("The first lawyers are being checked")}</h2>
        <p className="mt-1 text-muted-foreground">{t("Do not wait for us if you have a deadline. These official pages list lawyers and free help now:")}</p>
        <ul className="mt-3 space-y-1">
          {GUIDES[region].free.links.map(([label, href]) => (
            <li key={href}><a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-medium text-primary underline">{t(label)}</a></li>
          ))}
        </ul>
      </section>
    );
  }
  return (
    <section>
      <p className="text-sm text-muted-foreground">{t("{0} {1}. The order changes every day and nobody can pay for a higher place.", [total, total === 1 ? t("lawyer") : t("lawyers")])}</p>
      <ul className="mt-3 grid gap-3 lg:grid-cols-2">
        {listings.map((lawyer) => (
          <li key={lawyer.slug}>
            <Link href={`/lawyers/${lawyer.slug}`} className="group flex h-full items-center gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/40 sm:p-5">
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-semibold group-hover:underline">{lawyer.full_name}</h2>
                <p className="text-sm text-muted-foreground">{[t(lawyer.enrolled_as), lawyer.city, region === "us" ? lawyer.licence_region : t(countryName(lawyer.country))].filter(Boolean).join(t(", "))}</p>
                <p className="mt-2 text-sm">{lawyer.services.slice(0, 4).map((entry) => t(entry)).join(" · ")}</p>
                <p className="mt-1 text-sm text-muted-foreground">{t("Speaks {0}", [lawyer.languages.map((entry) => t(entry)).join(t(", "))])}</p>
                {lawyer.fee_options.length ? <p className="mt-1 text-sm text-muted-foreground">{lawyer.fee_options.map((entry) => t(entry)).join(t(", "))}</p> : null}
                {lawyer.licence_checked_at
                  ? <p className="mt-2 flex items-center gap-1.5 text-sm text-success"><BadgeCheck className="h-4 w-4 shrink-0" aria-hidden />{" "}{t("Licence checked {0}", [t.date(formatDate(lawyer.licence_checked_at))])}</p>
                  : <p className="mt-2 text-sm text-muted-foreground">{t("Licence not checked by us")}</p>}
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      {pages > 1 ? (
        <nav aria-label={t("Pages")} className="mt-6 flex items-center justify-center gap-3">
          {page > 1 ? <Button asChild variant="outline"><Link href={pageHref(page - 1)}>{t("Previous")}</Link></Button> : null}
          <span className="text-sm text-muted-foreground">{t("Page {0} of {1}", [page, pages])}</span>
          {page < pages ? <Button asChild variant="outline"><Link href={pageHref(page + 1)}>{t("Next")}</Link></Button> : null}
        </nav>
      ) : null}
    </section>
  );
}
