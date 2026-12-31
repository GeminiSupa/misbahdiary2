import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { BadgeCheck, ChevronRight, Search } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import {
  directoryCities,
  directoryCourts,
  languageOptions,
  practiceAreaOptions,
} from "@/lib/constants/directory";
import { LISTINGS_PER_PAGE, searchListings, type ListingFilters } from "@/lib/server/lawyer-listings";
import { getSiteUrl } from "@/lib/seo";
import { formatDate } from "@/lib/time";
import { getT } from "#i18n";
import { localizeMetadata } from "@/lib/i18n/metadata";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const oneOf = (options: readonly string[], value: unknown) =>
  typeof value === "string" && options.includes(value) ? value : undefined;

function readFilters(params: Awaited<SearchParams>): { filters: ListingFilters; page: number } {
  const page = Number(params.page);
  return {
    filters: {
      city: oneOf(directoryCities, params.city),
      court: oneOf(directoryCourts, params.court),
      practice: oneOf(practiceAreaOptions, params.practice),
      language: oneOf(languageOptions, params.language),
      whatsapp: params.whatsapp === "1" ? "1" : undefined,
      checked: params.checked === "1" ? "1" : undefined,
      area: typeof params.area === "string" ? params.area.trim().slice(0, 80) || undefined : undefined,
    },
    page: Number.isInteger(page) && page > 0 && page <= 50 ? page : 1,
  };
}

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const { filters, page } = readFilters(await searchParams);
  const filtered = Object.values(filters).some(Boolean) || page > 1;
  // Search results and an empty directory are not worth a place in Google.
  const index = !filtered && (await searchListings({}, 1)).total > 0;
  return localizeMetadata({
    title: "Find a Lawyer in Pakistan by City, Court and Practice Area",
    description:
      "Search advocates in Pakistan by city, area, court and practice area. A badge shows whose licence we have checked. Call, WhatsApp or message them directly.",
    alternates: { canonical: "/lawyers" },
    ...(index ? {} : { robots: { index: false, follow: true } }),
  });
}

const CITY_PAGES = ["Islamabad", "Lahore", "Karachi"];

export default async function LawyersPage({ searchParams }: { searchParams: SearchParams }) {
  const t = await getT();
  const { filters, page } = readFilters(await searchParams);
  const { listings, total, failed } = await searchListings(filters, page);
  const filtered = Object.values(filters).some(Boolean);
  const pages = Math.ceil(total / LISTINGS_PER_PAGE);
  const pageHref = (target: number) => {
    const query = new URLSearchParams(Object.entries(filters).filter((entry): entry is [string, string] => Boolean(entry[1])));
    if (target > 1) query.set("page", String(target));
    return `/lawyers${query.size ? `?${query}` : ""}`;
  };

  const select = (name: keyof ListingFilters, label: string, any: string, options: readonly string[]) => (
    <div className="space-y-1.5">
      <label htmlFor={`filter-${name}`} className="text-sm font-medium">{t(label)}</label>
      <NativeSelect id={`filter-${name}`} name={name} defaultValue={filters[name] ?? ""}>
        <option value="">{t(any)}</option>
        {options.map((option) => <option key={option}>{t(option)}</option>)}
      </NativeSelect>
    </div>
  );

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      {listings.length > 0 && !filtered && page === 1 ? (<JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: "Find a lawyer in Pakistan",
            url: `${getSiteUrl()}/lawyers`,
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: total,
              itemListOrder: "https://schema.org/ItemListUnordered",
              itemListElement: listings.map((lawyer, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: lawyer.full_name,
                url: `${getSiteUrl()}/lawyers/${lawyer.slug}`,
              })),
            },
          }}
        />) : null}
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t("Find a lawyer")}</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
        {t("Search by city, court and practice area, then contact the advocate yourself. Searching is free and needs no account.")}
      </p>

      <form
        // Clearing the filters is a soft navigation; the key resets the fields.
        key={JSON.stringify(filters)}
        action="/lawyers"
        className="mt-8 grid items-end gap-4 rounded-xl border border-border bg-card p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3"
      >
        {select("city", "City", "Any city", directoryCities)}
        {select("practice", "Practice area", "Any practice area", practiceAreaOptions)}
        {select("court", "Court", "Any court", directoryCourts)}
        <div className="space-y-1.5">
          <label htmlFor="filter-area" className="text-sm font-medium">{t("Area")}</label>
          <Input id="filter-area" name="area" maxLength={80} defaultValue={filters.area ?? ""} placeholder={t("Blue Area")} />
        </div>
        {select("language", "Language", "Any language", languageOptions)}
        <div className="flex flex-col sm:col-span-2 sm:flex-row sm:gap-6">
          <label className="flex min-h-11 items-center gap-3 text-sm font-medium">
            <input type="checkbox" name="checked" value="1" defaultChecked={Boolean(filters.checked)} className="h-5 w-5 accent-primary" />
            {t("Licence checked only")}
          </label>
          <label className="flex min-h-11 items-center gap-3 text-sm font-medium">
            <input type="checkbox" name="whatsapp" value="1" defaultChecked={Boolean(filters.whatsapp)} className="h-5 w-5 accent-primary" />
            {t("Takes WhatsApp")}
          </label>
        </div>
        <div className="flex gap-2">
          <Button type="submit" className="flex-1">
            <Search className="h-4 w-4" />{" "}{t("Search")}
          </Button>
          {filtered ? (<Button asChild variant="outline">
              <Link href="/lawyers">{t("Clear")}</Link>
            </Button>) : null}
        </div>
      </form>

      {listings.length > 0 ? (<>
          <p className="mt-8 text-sm text-muted-foreground">
            {t("{0} {1}. The order changes every day and nobody can pay for a higher place.", [total, total === 1 ? t("lawyer") : t("lawyers")])}
          </p>
          <ul className="mt-3 grid gap-3 lg:grid-cols-2">
            {listings.map((lawyer) => (
              <li key={lawyer.slug}>
                <Link
                  href={`/lawyers/${lawyer.slug}`}
                  className="group flex h-full items-center gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/40 sm:p-5"
                >
                  <div className="min-w-0 flex-1">
                    <h2 className="text-lg font-semibold group-hover:underline">{lawyer.full_name}</h2>
                    <p className="text-sm text-muted-foreground">
                      {[t(lawyer.enrolled_as), t(lawyer.area), t(lawyer.city)].filter(Boolean).join(t(", "))}
                    </p>
                    {lawyer.other_cities.length > 0 ? (<p className="text-sm text-muted-foreground">{t("Also in {0}", [lawyer.other_cities.map((entry) => t(entry)).join(t(", "))])}</p>) : null}
                    <p className="mt-2 text-sm">{lawyer.practice_areas.map((entry) => t(entry)).join(" · ")}</p>
                    {lawyer.licence_checked_at ? (<p className="mt-2 flex items-center gap-1.5 text-sm text-success">
                        <BadgeCheck className="h-4 w-4 shrink-0" aria-hidden />{" "}{t("Licence checked {0}", [t.date(formatDate(lawyer.licence_checked_at))])}
                      </p>) : (<p className="mt-2 text-sm text-muted-foreground">{t("Licence not checked by us")}</p>)}
                  </div>
                  <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </>) : (<section className="mt-8 rounded-xl border border-border bg-card p-6 sm:p-8">
          <h2 className="text-lg font-semibold">
            {failed ? t("The directory is not available right now") : total > 0 ? t("There are no more lawyers on this page") : filtered ? t("No listed lawyer matches this search yet") : t("The first lawyers are being checked")}
          </h2>
          <p className="mt-1 text-muted-foreground">
            {filtered && !failed ? t("Try fewer filters, or see the law firms we know of:") : t("Meanwhile, see the law firms we know of:")}{" "}
            {CITY_PAGES.map((city, index) => (
              <span key={city}>
                {index === 0 ? "" : index === CITY_PAGES.length - 1 ? t(" and ") : t.locale === "ur" ? "، " : ", "}
                <Link href={`/lawyers-in-${city.toLowerCase()}`} className="font-medium text-primary underline">{t(city)}</Link>
              </span>
            ))}
            .
          </p>
        </section>)}

      {pages > 1 ? (<nav aria-label={t("Pages")} className="mt-6 flex items-center justify-center gap-3">
          {page > 1 ? <Button asChild variant="outline"><Link href={pageHref(page - 1)}>{t("Previous")}</Link></Button> : null}
          <span className="text-sm text-muted-foreground">{t("Page {0} of {1}", [page, pages])}</span>
          {page < pages ? <Button asChild variant="outline"><Link href={pageHref(page + 1)}>{t("Next")}</Link></Button> : null}
        </nav>) : null}

      <div className="mt-12 grid gap-8 border-t border-border pt-8 sm:grid-cols-2">
        <section>
          <h2 className="font-semibold">{t("Asylum or visa case in the USA, the UK or Europe?")}</h2>
          <p className="mt-1 text-muted-foreground">
            {t.rich("You need a lawyer licensed there. <0>Find an immigration or asylum lawyer</0>", [(children) => <Link href="/immigration-lawyers" className="font-medium text-primary underline">{children}</Link>])}
          </p>
        </section>
        <section>
          <h2 className="font-semibold">{t("What “licence checked” means")}</h2>
          <p className="mt-1 text-muted-foreground">
            {t("We compared the advocate's details with their bar card and bar council record on the date shown. It is not a recommendation. If there is no badge, we have not checked the licence. Ask the bar council before you hire anyone.")}
          </p>
        </section>
        <section>
          <h2 className="font-semibold">{t("Are you an advocate?")}</h2>
          <p className="mt-1 text-muted-foreground">
            {t.rich("A listing is free. <0>See how to get listed</0>", [(children) => <Link href="/for-lawyers" className="font-medium text-primary underline">{children}</Link>])}
          </p>
        </section>
        <section>
          <h2 className="font-semibold">{t("Are you outside Pakistan?")}</h2>
          <p className="mt-1 text-muted-foreground">
            {t.rich("You can contact a lawyer by phone or WhatsApp and act through a power of attorney. <0>Read the steps for your country</0>", [(children) => <Link href="/overseas" className="font-medium text-primary underline">{children}</Link>])}
          </p>
        </section>
      </div>
    </main>
  );
}
