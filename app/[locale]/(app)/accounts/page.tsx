import { ArrowDownLeft, ArrowUpRight, BookText, Plus, Undo2 } from "lucide-react";
import { addAccount, addOffice, moneyIn, moneyOut, moveClientMoney, reverseEntry, setReceiptsAccount, startAccounts, transferMoney } from "@/app/[locale]/(app)/accounts/actions";
import { AppPageHero, AppPageShell } from "@/components/layout/app-page-shell";
import { ActionButton } from "@/components/office/action-button";
import { FormSheet, type Field, type Option } from "@/components/office/form-sheet";
import { JournalSheet } from "@/components/office/journal-sheet";
import { Card, Closed, MoneyTable, ViewTabs } from "@/components/office/section";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { StatBody } from "@/components/ui/stat-tile";
import { StatusPill } from "@/components/ui/status-pill";
import { pageMetadata } from "@/lib/i18n/metadata";
import { pkr } from "@/lib/money";
import { buildReports, getAccounts, getOffices, getTotals, type Account } from "@/lib/server/accounts";
import { getMember } from "@/lib/server/office";
import { formatDate, pakistanDate } from "@/lib/time";
import { getT } from "#i18n";

export const generateMetadata = pageMetadata({ title: "Accounts" });

const VIEWS: [string, string][] = [["overview", "Overview"], ["entries", "Entries"], ["reports", "Reports"], ["client-money", "Client money"], ["setup", "Accounts and offices"]];
const TYPES = { asset: "What you own", liability: "What you owe", equity: "Owner's share", income: "Income", expense: "Expenses" } as const;
const PAGE = 50;
const isDate = (value?: string): value is string => /^\d{4}-\d{2}-\d{2}$/.test(value ?? "") && !Number.isNaN(Date.parse(value!));

type Search = { view?: string; from?: string; to?: string; office?: string; page?: string };
type Entry = {
  id: string; entry_no: number; entry_date: string; description: string; source: string; source_id: string | null; office_id: string | null; reverses_id: string | null;
  client: { full_name: string | null } | null;
  lines: { account_id: string; debit: number; credit: number }[];
};

export default async function AccountsPage({ searchParams }: { searchParams: Promise<Search> }) {
  const t = await getT();
  const { db, firmId, isPrincipal } = await getMember();
  if (!isPrincipal) return <Closed reason="role" />;
  const { state, accounts, receipts } = await getAccounts();
  if (state === "off") return <Closed reason="off" />;
  const hero = <AppPageHero icon={<BookText />} title="Accounts" />;
  if (state === "new") {
    return (
      <AppPageShell>
        {hero}
        <EmptyState
          icon={<BookText />}
          title="Set up your accounts"
          description="We create the accounts a law office needs and bring in your invoices and payments. After that, every invoice and payment is posted for you."
          action={<ActionButton action={startAccounts} label="Set up accounts" variant="default" size="default" done="Your accounts are ready" />}
        />
      </AppPageShell>
    );
  }

  const search = await searchParams;
  const view = VIEWS.some(([value]) => value === search.view) ? search.view! : "overview";
  const today = pakistanDate();
  // The tax year in Pakistan starts on 1 July.
  const yearStart = `${Number(today.slice(0, 4)) - (today.slice(5, 7) < "07" ? 1 : 0)}-07-01`;
  const to = isDate(search.to) ? search.to : today;
  const from = isDate(search.from) && search.from <= to ? search.from : yearStart <= to ? yearStart : to;
  const offices = await getOffices();
  const office = search.office === "main" || offices.some(({ id }) => id === search.office) ? search.office! : "all";
  const officeName = (id: string | null) => (id ? offices.find((o) => o.id === id)?.name ?? "" : t("Main office"));
  const officeOptions: Option[] = offices.map(({ id, name }) => ({ value: id, label: name }));

  const option = (account: Account): Option => ({ value: account.id, label: account.name, group: TYPES[account.type] });
  const moneyOptions = accounts.filter((a) => a.is_money).map(({ id, name }) => ({ value: id, label: name }));
  const free = accounts.filter((a) => !["receivable", "trust_bank", "trust_owed", "between_offices"].includes(a.role ?? ""));
  const officeField: Field[] = offices.length ? [{ name: "office", label: "Office", type: "select", options: officeOptions, optional: true, placeholder: "Main office" }] : [];
  const entryFields = (moneyLabel: string, accountLabel: string, choices: Option[]): Field[] => [
    { name: "amount", label: "Amount (PKR)", type: "money", min: "0.01" },
    { name: "account", label: accountLabel, type: "select", options: choices },
    { name: "money", label: moneyLabel, type: "select", options: moneyOptions, defaultValue: receipts ?? undefined },
    { name: "description", label: "Description", maxLength: 300 },
    { name: "date", label: "Date", type: "date", defaultValue: today, max: today },
    ...officeField,
  ];
  const inChoices = free.filter((a) => !a.is_money && ["income", "equity", "liability"].includes(a.type)).sort((a, b) => Number(b.type === "income") - Number(a.type === "income")).map(option);
  const outChoices = free.filter((a) => !a.is_money && a.type !== "income").sort((a, b) => Number(b.type === "expense") - Number(a.type === "expense")).map(option);

  const totals = view === "overview" || view === "reports" ? await getTotals(accounts, from, to, office) : [];
  const report = buildReports(totals);

  const filters = (
    <form className="grid grid-cols-2 items-end gap-2 sm:flex print:hidden">
      <input type="hidden" name="view" value={view} />
      <div className="space-y-1"><Label htmlFor="from">{t("From date")}</Label><Input id="from" name="from" type="date" defaultValue={from} max={today} /></div>
      <div className="space-y-1"><Label htmlFor="to">{t("To date")}</Label><Input id="to" name="to" type="date" defaultValue={to} max={today} /></div>
      {offices.length ? (
        <div className="col-span-2 space-y-1 sm:w-56">
          <Label htmlFor="office">{t("Office")}</Label>
          <NativeSelect id="office" name="office" defaultValue={office}>
            <option value="all">{t("All offices together")}</option>
            <option value="main">{t("Main office")}</option>
            {offices.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </NativeSelect>
        </div>
      ) : null}
      <Button type="submit" variant="outline" className="col-span-2">{t("Show")}</Button>
    </form>
  );

  const listEntries = async (limit: number, page = 1) => {
    let query = db.from("journal_entries")
      .select("id, entry_no, entry_date, description, source, source_id, office_id, reverses_id, client:clients(full_name), lines:journal_lines(account_id, debit, credit)", { count: "exact" })
      .eq("firm_id", firmId).gte("entry_date", from).lte("entry_date", to)
      .order("entry_date", { ascending: false }).order("entry_no", { ascending: false }).range((page - 1) * limit, page * limit - 1);
    if (office === "main") query = query.is("office_id", null);
    else if (office !== "all") query = query.eq("office_id", office);
    const { data, count, error } = await query;
    if (error) throw new Error("Could not load the entries");
    const entries = data as unknown as Entry[];
    const { data: reversals } = await db.from("journal_entries").select("reverses_id").in("reverses_id", entries.map((e) => e.id));
    return { entries, count: count ?? 0, reversed: new Set(reversals?.map((r) => r.reverses_id)) };
  };
  const accountName = new Map(accounts.map((a) => [a.id, a.name]));
  const entryList = ({ entries, reversed }: Awaited<ReturnType<typeof listEntries>>) => (
    <ul className="divide-y divide-border">
      {entries.map((entry) => (
        <li key={entry.id} className="space-y-2 py-3 first:pt-0 last:pb-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="break-words font-semibold">{t.msg(entry.description)}</p>
              <p className="text-sm text-muted-foreground">
                {[t.date(formatDate(entry.entry_date)), t("No. {0}", [entry.entry_no]), entry.client?.full_name, offices.length ? officeName(entry.office_id) : null].filter(Boolean).join(" · ")}
              </p>
            </div>
            {reversed.has(entry.id) ? <StatusPill>{t("Reversed")}</StatusPill>
              : entry.reverses_id || !(["manual", "transfer"].includes(entry.source) || (entry.source === "trust" && !entry.source_id)) ? null : (
                <ActionButton
                  action={reverseEntry.bind(null, entry.id)} label="Reverse" icon={<Undo2 />} variant="ghost"
                  confirm={{ title: "Reverse this entry?", description: "An opposite entry dated today cancels it. Both stay in the records.", button: "Reverse" }}
                />
              )}
          </div>
          <table className="w-full text-sm">
            <thead className="sr-only"><tr><th>{t("Account")}</th><th>{t("Debit")}</th><th>{t("Credit")}</th></tr></thead>
            <tbody>
              {[...entry.lines].sort((a, b) => b.debit - a.debit).map((line, index) => (
                <tr key={index}>
                  <td className={line.credit > 0 ? "py-0.5 ps-5 text-muted-foreground" : "py-0.5"}>{t(accountName.get(line.account_id))}</td>
                  <td className="w-28 py-0.5 text-end tabular-nums">{line.debit > 0 ? Number(line.debit).toLocaleString("en-PK") : ""}</td>
                  <td className="w-28 py-0.5 text-end tabular-nums">{line.credit > 0 ? Number(line.credit).toLocaleString("en-PK") : ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </li>
      ))}
    </ul>
  );

  let content;
  if (view === "overview") {
    const cash = totals.filter((a) => a.is_money);
    const at = (role: string) => totals.find((a) => a.role === role)?.balance ?? 0;
    const recent = await listEntries(8);
    content = (
      <>
        {filters}
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
          {[
            ["Cash and bank", cash.reduce((s, a) => s + a.balance, 0), "Your firm's own money"],
            ["Profit", report.profit, "Income minus expenses in this period"],
            ["Fees clients owe", at("receivable"), "Sent invoices not paid yet"],
            ["Client money held", -at("trust_owed"), "Not your firm's money"],
          ].map(([label, amount, hint]) => (
            <div key={label} className="sap-tile p-3.5 sm:p-4"><StatBody label={String(label)} value={<bdi>{pkr(Number(amount))}</bdi>} hint={String(hint)} tone={Number(amount) < 0 ? "danger" : undefined} /></div>
          ))}
        </div>
        <Card title="Latest entries">{recent.entries.length ? entryList(recent) : <p className="text-sm text-muted-foreground">{t("No entries in this period.")}</p>}</Card>
      </>
    );
  } else if (view === "entries") {
    const page = Math.max(1, Number.parseInt(search.page ?? "1", 10) || 1);
    const list = await listEntries(PAGE, page);
    const link = (n: number) => `/accounts?${new URLSearchParams({ view, from, to, office, page: String(n) })}`;
    content = (
      <>
        {filters}
        <Card title="Entries" note="Entries are never edited or deleted. A mistake is corrected by reversing it.">
          {list.entries.length ? entryList(list) : <p className="text-sm text-muted-foreground">{t("No entries in this period.")}</p>}
          {list.count > PAGE ? (
            <div className="flex justify-between gap-2 border-t border-border pt-3">
              {page > 1 ? <Button asChild variant="outline" size="sm"><a href={link(page - 1)}>{t("Newer")}</a></Button> : <span />}
              {page * PAGE < list.count ? <Button asChild variant="outline" size="sm"><a href={link(page + 1)}>{t("Older")}</a></Button> : null}
            </div>
          ) : null}
        </Card>
      </>
    );
  } else if (view === "reports") {
    const rows = (list: { id: string; name: string; amount: number }[]) => list.map((a) => ({ key: a.id, label: a.name, amount: a.amount }));
    const trial = totals.filter((a) => a.balance !== 0);
    content = (
      <>
        {filters}
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <Card title="Profit and loss" note={t("{0} to {1}", [t.date(formatDate(from)), t.date(formatDate(to))])}>
            <MoneyTable rows={rows(report.income)} total={{ label: "Total income", amount: report.incomeTotal }} />
            <MoneyTable rows={rows(report.expense)} total={{ label: "Total expenses", amount: report.expenseTotal }} />
            <MoneyTable rows={[]} total={{ label: report.profit < 0 ? "Loss" : "Profit", amount: report.profit }} />
          </Card>
          <Card title="Balance sheet" note={t("On {0}", [t.date(formatDate(to))])}>
            <MoneyTable rows={rows(report.assets)} total={{ label: "Total owned", amount: report.assetsTotal }} />
            <MoneyTable
              rows={[...rows(report.liabilities), ...rows(report.equity), { key: "profit", label: "Profit so far", amount: report.profitSoFar }]}
              total={{ label: "Total owed and owner's share", amount: report.claimsTotal }}
            />
          </Card>
        </div>
        <Card title="Trial balance" note={t("On {0}", [t.date(formatDate(to))])}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border text-muted-foreground"><th className="py-2 text-start font-medium">{t("Account")}</th><th className="py-2 text-end font-medium">{t("Debit")}</th><th className="py-2 text-end font-medium">{t("Credit")}</th></tr></thead>
              <tbody className="divide-y divide-border">
                {trial.map((a) => (
                  <tr key={a.id}><td className="py-2 pe-3"><bdi className="text-muted-foreground">{a.code}</bdi> {t(a.name)}</td><td className="py-2 text-end tabular-nums">{a.balance > 0 ? a.balance.toLocaleString("en-PK") : ""}</td><td className="py-2 text-end tabular-nums">{a.balance < 0 ? (-a.balance).toLocaleString("en-PK") : ""}</td></tr>
                ))}
              </tbody>
              <tfoot><tr className="border-t-2 border-border font-semibold"><td className="py-2">{t("Total")}</td>
                {[1, -1].map((sign) => <td key={sign} className="py-2 text-end tabular-nums">{trial.reduce((s, a) => s + Math.max(0, sign * a.balance), 0).toLocaleString("en-PK", { maximumFractionDigits: 2 })}</td>)}
              </tr></tfoot>
            </table>
          </div>
        </Card>
      </>
    );
  } else if (view === "client-money") {
    const [{ data: held }, { data: clients }, { data: unpaid }] = await Promise.all([
      db.rpc("trust_balances"),
      db.from("clients").select("id, full_name").eq("firm_id", firmId).order("full_name"),
      db.from("invoices").select("id, invoice_number, client_id, total_amount, amount_paid").eq("firm_id", firmId).in("status", ["sent", "overdue"]).order("issue_date"),
    ]);
    const nameOf = new Map(clients?.map((c) => [c.id, c.full_name ?? t("Client")]));
    const balances = ((held ?? []) as { client_id: string; office_id: string | null; balance: number }[]).map((b) => ({ ...b, balance: Number(b.balance) }));
    const total = balances.reduce((s, b) => s + b.balance, 0);
    const clientOptions = (clients ?? []).map((c) => ({ value: c.id, label: c.full_name ?? "Client" }));
    const withMoney = clientOptions.filter((c) => balances.some((b) => b.client_id === c.value));
    const common: Field[] = [{ name: "description", label: "Description", maxLength: 300 }, { name: "date", label: "Date", type: "date", defaultValue: today, max: today }, ...officeField];
    content = (
      <Card
        title="Client money"
        note="Money that belongs to a client, such as an advance or a settlement. Keep it in its own bank account. It is not income until you use it to pay an invoice."
        action={<div className="flex flex-wrap gap-2">
          {clientOptions.length ? <FormSheet trigger="Receive" icon={<ArrowDownLeft />} variant="default" size="sm" title="Receive client money" submit="Save" action={moveClientMoney} fields={[
            { name: "kind", label: "Kind", type: "select", options: [{ value: "receive", label: "Received from the client" }] },
            { name: "client", label: "Client", type: "select", options: clientOptions }, { name: "amount", label: "Amount (PKR)", type: "money", min: "0.01" }, ...common]} /> : null}
          {withMoney.length ? <FormSheet trigger="Use or pay out" icon={<ArrowUpRight />} size="sm" title="Use client money" submit="Save" action={moveClientMoney} fields={[
            { name: "kind", label: "What for?", type: "select", options: [{ value: "pay_out", label: "Pay back or pay for the client" }, ...(unpaid?.length ? [{ value: "to_fees", label: "Pay one of their invoices" }] : [])] },
            { name: "client", label: "Client", type: "select", options: withMoney },
            { name: "invoice", label: "Invoice", type: "select", when: { field: "kind", is: ["to_fees"] }, options: (unpaid ?? []).map((i) => ({ value: i.id, label: `${i.invoice_number} · ${nameOf.get(i.client_id) ?? ""} · ${pkr(Number(i.total_amount) - Number(i.amount_paid))}` })) },
            { name: "amount", label: "Amount (PKR)", type: "money", min: "0.01" }, ...common]} /> : null}
        </div>}
      >
        <MoneyTable
          rows={balances.map((b) => ({ key: `${b.client_id}${b.office_id}`, label: nameOf.get(b.client_id) ?? "Client", note: offices.length ? officeName(b.office_id) : null, amount: b.balance }))}
          total={{ label: "Total held for clients", amount: total }}
          empty="You hold no client money."
        />
        {balances.length ? <p className="text-sm text-muted-foreground">{t("The client money bank account should show exactly {0}. Check it against your bank statement every month.", [pkr(total)])}</p> : null}
      </Card>
    );
  } else {
    content = (
      <>
        <Card title="Offices and companies" note="Each office or company has its own accounts, and the reports can add them all together. Choose the office of a case on the case page."
          action={<FormSheet trigger="Add office" icon={<Plus />} size="sm" title="Add office" action={addOffice} fields={[{ name: "name", label: "Name", maxLength: 80, placeholder: "Lahore office" }]} />}>
          <ul className="divide-y divide-border text-sm"><li className="py-2.5">{t("Main office")}</li>{offices.map((o) => <li key={o.id} className="py-2.5">{o.name}</li>)}</ul>
        </Card>
        <Card title="Accounts" action={<div className="flex flex-wrap gap-2">
          <FormSheet trigger="Where payments go" size="sm" title="Where invoice payments go" intro="New invoice payments are added to this account." action={setReceiptsAccount} fields={[{ name: "account", label: "Account", type: "select", options: moneyOptions, defaultValue: receipts ?? undefined }]} />
          <FormSheet trigger="Add account" icon={<Plus />} size="sm" title="Add account" action={addAccount} fields={[
            { name: "name", label: "Name", maxLength: 80, placeholder: "Meezan Bank" },
            { name: "type", label: "Type", type: "select", options: Object.entries(TYPES).map(([value, label]) => ({ value, label })) },
            { name: "isMoney", label: "This is a cash or bank account", type: "checkbox", optional: true, when: { field: "type", is: ["asset"] } },
            { name: "code", label: "Account number", type: "number", min: "100", max: "999999", hint: "3 to 6 digits. The accounts are listed in this order." },
          ]} />
        </div>}>
          {(Object.keys(TYPES) as Account["type"][]).map((type) => (
            <div key={type}>
              <h3 className="pt-2 text-sm font-semibold text-muted-foreground">{t(TYPES[type])}</h3>
              <ul className="divide-y divide-border text-sm">{accounts.filter((a) => a.type === type).map((a) => (
                <li key={a.id} className="flex items-center gap-3 py-2.5"><bdi className="w-14 tabular-nums text-muted-foreground">{a.code}</bdi>{t(a.name)}{a.id === receipts ? <StatusPill tone="info">{t("Payments go here")}</StatusPill> : null}</li>
              ))}</ul>
            </div>
          ))}
        </Card>
      </>
    );
  }

  return (
    <AppPageShell>
      <AppPageHero icon={<BookText />} title="Accounts" actions={
        <div className="grid grid-cols-2 gap-2 sm:flex print:hidden">
          <FormSheet trigger="Money in" icon={<ArrowDownLeft />} variant="default" title="Money in" intro="For money that is not an invoice payment. Record invoice payments in Billing." action={moneyIn} fields={entryFields("Received in", "What was it?", inChoices)} />
          <FormSheet trigger="Money out" icon={<ArrowUpRight />} title="Money out" action={moneyOut} fields={entryFields("Paid from", "What was it for?", outChoices)} />
          <FormSheet trigger="Transfer" title="Transfer" action={transferMoney} fields={[
            { name: "amount", label: "Amount (PKR)", type: "money", min: "0.01" },
            { name: "from", label: "From account", type: "select", options: moneyOptions },
            ...(offices.length ? [{ name: "fromOffice", label: "From office", type: "select", options: officeOptions, optional: true, placeholder: "Main office" } satisfies Field] : []),
            { name: "to", label: "To account", type: "select", options: moneyOptions, defaultValue: moneyOptions[1]?.value },
            ...(offices.length ? [{ name: "toOffice", label: "To office", type: "select", options: officeOptions, optional: true, placeholder: "Main office" } satisfies Field] : []),
            { name: "description", label: "Description", maxLength: 300, optional: true },
            { name: "date", label: "Date", type: "date", defaultValue: today, max: today },
          ]} />
          <JournalSheet accounts={free.map((a) => ({ value: a.id, label: a.name }))} offices={officeOptions} today={today} />
        </div>
      } />
      <ViewTabs base="/accounts" current={view} views={VIEWS} />
      {content}
    </AppPageShell>
  );
}
