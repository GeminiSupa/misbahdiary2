import { getMember, notSetUp } from "@/lib/server/office";

export type Account = { id: string; code: string; name: string; type: "asset" | "liability" | "equity" | "income" | "expense"; role: string | null; is_money: boolean };
export type AccountTotal = Account & {
  /** Balance at the start of the period, movement, and balance at the end. Positive is a debit. */
  before: number; debit: number; credit: number; balance: number;
};
export type Office = { id: string; name: string };

export async function getOffices(): Promise<Office[]> {
  const { db, firmId } = await getMember();
  const { data } = await db.from("offices").select("id, name").eq("firm_id", firmId).order("name");
  return data ?? [];
}

/** "off" until the database update is run, "new" until the firm sets up its accounts. */
export async function getAccounts() {
  const { db, firmId } = await getMember();
  const [settings, accounts] = await Promise.all([
    db.from("ledger_settings").select("receipts_account_id").eq("firm_id", firmId).maybeSingle(),
    db.from("ledger_accounts").select("id, code, name, type, role, is_money").eq("firm_id", firmId).order("code"),
  ]);
  if (notSetUp(settings.error)) return { state: "off" as const, accounts: [], receipts: null };
  if (settings.error || accounts.error) throw new Error("Could not load the accounts");
  return {
    state: settings.data ? ("ready" as const) : ("new" as const),
    accounts: (accounts.data ?? []) as Account[],
    receipts: (settings.data?.receipts_account_id as string | undefined) ?? null,
  };
}

export async function getTotals(accounts: Account[], from: string, to: string, office: string): Promise<AccountTotal[]> {
  const { db } = await getMember();
  const { data, error } = await db.rpc("ledger_totals", { p_from: from, p_to: to, p_office: office });
  if (error) throw new Error("Could not load the totals");
  const byId = new Map((data as { account_id: string; before: string; debit: string; credit: string }[]).map((row) => [row.account_id, row]));
  return accounts.map((account) => {
    const row = byId.get(account.id);
    const [before, debit, credit] = [Number(row?.before ?? 0), Number(row?.debit ?? 0), Number(row?.credit ?? 0)];
    return { ...account, before, debit, credit, balance: round(before + debit - credit) };
  });
}

export const round = (n: number) => Math.round(n * 100) / 100;

/** The statements an accountant asks for, worked out from the same totals. */
export function buildReports(totals: AccountTotal[]) {
  const move = (type: Account["type"], sign: 1 | -1) =>
    totals.filter((a) => a.type === type).map((a) => ({ ...a, amount: round(sign * (a.debit - a.credit)) })).filter((a) => a.amount !== 0);
  const end = (type: Account["type"], sign: 1 | -1) =>
    totals.filter((a) => a.type === type).map((a) => ({ ...a, amount: round(sign * a.balance) })).filter((a) => a.amount !== 0);
  const sum = (rows: { amount: number }[]) => round(rows.reduce((total, row) => total + row.amount, 0));

  const income = move("income", -1), expense = move("expense", 1);
  const assets = end("asset", 1), liabilities = end("liability", -1), equity = end("equity", -1);
  const profit = round(sum(income) - sum(expense));
  // Profit of every period so far belongs to the owners.
  const profitSoFar = round(-totals.filter((a) => a.type === "income" || a.type === "expense").reduce((s, a) => s + a.balance, 0));
  return {
    income, expense, incomeTotal: sum(income), expenseTotal: sum(expense), profit,
    assets, liabilities, equity, profitSoFar,
    assetsTotal: sum(assets), claimsTotal: round(sum(liabilities) + sum(equity) + profitSoFar),
  };
}
