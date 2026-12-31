import { getFirmPlace } from "@/lib/server/firm-place";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import Link from "@/components/i18n/link";
import { Search } from "lucide-react";
import { AppPageHero, AppPageShell } from "@/components/layout/app-page-shell";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { getT, useT } from "#i18n";

type SearchPageProps = {
  searchParams: Promise<{ q?: string }>;
};

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const t = await getT();
  const resolvedSearchParams = await searchParams;
  const query = (resolvedSearchParams.q ?? "").trim();
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !query) {
    return (
      <AppPageShell>
        <AppPageHero icon={<Search />} title={t("Search")} />
        <SearchForm defaultValue="" />
      </AppPageShell>
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("firm_id")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.firm_id) {
    return null;
  }

  const safeQuery = query.replace(/[,%()]/g, " ").trim();
  const likeQuery = `%${safeQuery}%`;

  const [mattersRes, clientsRes, invoicesRes] = await Promise.all([
    supabase
      .from("matters")
      .select("id, serial_number, case_number, court_name, district")
      .eq("firm_id", profile.firm_id)
      .or(
        `serial_number.ilike.${likeQuery},case_number.ilike.${likeQuery},court_name.ilike.${likeQuery},district.ilike.${likeQuery}`,
      )
      .order("created_at", { ascending: false })
      .limit(10),
    supabase
      .from("clients")
      .select("id, full_name, name, cnic, email")
      .eq("firm_id", profile.firm_id)
      .or(
        `full_name.ilike.${likeQuery},name.ilike.${likeQuery},cnic.ilike.${likeQuery},email.ilike.${likeQuery}`,
      )
      .limit(10),
    supabase
      .from("invoices")
      .select("id, invoice_number, status, total_amount")
      .eq("firm_id", profile.firm_id)
      .ilike("invoice_number", likeQuery)
      .order("issue_date", { ascending: false })
      .limit(10),
  ]);

  const { money } = await getFirmPlace();
  const matters = mattersRes.data ?? [];
  // Type assertion needed due to TypeScript type inference issues
  const clients = (clientsRes.data as Array<{ id: string; full_name?: string | null; name?: string | null; cnic?: string | null; email?: string | null }> | null) ?? [];
  const invoices = invoicesRes.data ?? [];

  const groups = [
    {
      title: "Matters",
      items: matters.map((matter) => ({
        id: matter.id,
        href: `/cases/${matter.id}`,
        title: [matter.serial_number, matter.case_number].filter(Boolean).join(" · ") || "Matter",
        detail: matter.court_name,
      })),
    },
    {
      title: "Clients",
      items: clients.map((client) => ({
        id: client.id,
        href: `/clients/${client.id}`,
        title: client.full_name ?? client.name ?? "Client",
        detail: [client.cnic, client.email].filter(Boolean).join(" · "),
      })),
    },
    {
      title: "Invoices",
      items: invoices.map((invoice) => ({
        id: invoice.id,
        href: "/billing",
        title: invoice.invoice_number,
        detail: `${money(Number(invoice.total_amount ?? 0))} · ${invoice.status}`,
      })),
    },
  ].filter((group) => group.items.length > 0);

  return (
    <AppPageShell>
      <AppPageHero icon={<Search />} title={t("Search")} />
      <SearchForm defaultValue={query} />

      {groups.length === 0 ? (<EmptyState
          icon={<Search />}
          title={t("Nothing found for \"{0}\"", [query])}
          description={t("Try a client name, CNIC, case number, court or invoice number.")}
        />) : (groups.map((group) => (
          <section key={group.title}>
            <h2 className="mb-2 font-semibold">{t(group.title)}</h2>
            <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
              {group.items.map((item) => (
                <li key={item.id}>
                  <Link href={item.href} className="block px-4 py-3 hover:bg-muted">
                    <span className="block truncate font-medium">{t(item.title)}</span>
                    {item.detail ? (<span className="block truncate text-sm text-muted-foreground">{t(item.detail)}</span>) : null}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )))}
    </AppPageShell>
  );
}

function SearchForm({ defaultValue }: { defaultValue: string }) {
  const t = useT();
  return (
    <form action="/search" role="search" className="flex gap-2">
      <Input
        name="q"
        type="search"
        defaultValue={defaultValue}
        autoFocus={!defaultValue}
        placeholder={t("Client, CNIC, case number, court")}
        aria-label={t("Search")}
      />
      <Button type="submit">{t("Search")}</Button>
    </form>
  );
}
