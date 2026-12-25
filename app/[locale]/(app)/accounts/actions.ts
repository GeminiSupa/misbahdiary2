"use server";

import { revalidatePath } from "next/cache";
import { fail, getMember, money, officeError, type Result, type Values } from "@/lib/server/office";
import { whyMyFeatureOff } from "@/lib/server/firm-access";

const orNull = (value?: string) => value || null;

async function run(context: string, name: string, args: Record<string, unknown> = {}): Promise<Result> {
  const off = await whyMyFeatureOff("accounts");
  if (off) return fail(off);
  const { db } = await getMember();
  const { error } = await db.rpc(name, args);
  if (error) return officeError(context, error);
  revalidatePath("/", "layout");
  return { success: true };
}

export const startAccounts = async () => run("Could not set up the accounts", "ledger_start");

const line = (account: string, debit: number, credit: number) => ({ account, debit, credit });

export async function moneyIn(v: Values): Promise<Result> {
  const amount = money(v.amount);
  if (!amount) return fail("Enter an amount greater than zero.");
  return run("Could not save the entry", "ledger_add_entry", {
    p_date: v.date, p_description: v.description, p_office: orNull(v.office), p_lines: [line(v.money, amount, 0), line(v.account, 0, amount)],
  });
}

export async function moneyOut(v: Values): Promise<Result> {
  const amount = money(v.amount);
  if (!amount) return fail("Enter an amount greater than zero.");
  return run("Could not save the entry", "ledger_add_entry", {
    p_date: v.date, p_description: v.description, p_office: orNull(v.office), p_lines: [line(v.account, amount, 0), line(v.money, 0, amount)],
  });
}

export async function transferMoney(v: Values): Promise<Result> {
  const amount = money(v.amount);
  if (!amount) return fail("Enter an amount greater than zero.");
  return run("Could not save the transfer", "ledger_transfer", {
    p_date: v.date, p_description: v.description || "Transfer", p_amount: amount, p_from: v.from, p_to: v.to,
    p_from_office: orNull(v.fromOffice), p_to_office: orNull(v.toOffice),
  });
}

export async function addJournal(input: { date: string; description: string; office: string; lines: { account: string; debit: string; credit: string }[] }): Promise<Result> {
  const lines = input.lines.map((l) => ({ account: l.account, debit: money(l.debit), credit: money(l.credit) })).filter((l) => l.debit || l.credit);
  if (lines.some((l) => l.debit === null || l.credit === null || (l.debit && l.credit))) return fail("Each line needs a debit or a credit, not both.");
  return run("Could not save the entry", "ledger_add_entry", { p_date: input.date, p_description: input.description, p_office: orNull(input.office), p_lines: lines });
}

export async function moveClientMoney(v: Values): Promise<Result> {
  const amount = money(v.amount);
  if (!amount) return fail("Enter an amount greater than zero.");
  return run("Could not save the client money", "trust_move", {
    p_kind: v.kind, p_client: orNull(v.client), p_amount: amount, p_date: v.date, p_description: v.description,
    p_office: orNull(v.office), p_invoice: v.kind === "to_fees" ? orNull(v.invoice) : null,
  });
}

export const reverseEntry = async (id: string) => run("Could not reverse the entry", "ledger_reverse", { p_entry: id });
export const addAccount = async (v: Values) => run("Could not add the account", "ledger_add_account", { p_code: v.code, p_name: v.name, p_type: v.type, p_is_money: v.type === "asset" && v.isMoney === "yes" });
export const setReceiptsAccount = async (v: Values) => run("Could not save the account", "ledger_set_receipts", { p_account: v.account });

export async function addOffice(v: Values): Promise<Result> {
  const off = await whyMyFeatureOff("accounts");
  if (off) return fail(off);
  const { db, firmId, isPrincipal } = await getMember();
  if (!isPrincipal) return fail("Only the firm owner or a principal partner can do this.");
  const name = (v.name ?? "").trim().slice(0, 80);
  if (!name) return fail("Enter a name.");
  const { error } = await db.from("offices").insert({ firm_id: firmId, name });
  if (error) return error.code === "23505" ? fail("You already have an office with this name.") : officeError("Could not add the office", error);
  revalidatePath("/", "layout");
  return { success: true };
}

export async function setMatterOffice(matterId: string, v: Values): Promise<Result> {
  const { db, firmId, isPrincipal } = await getMember();
  if (!isPrincipal) return fail("Only the firm owner or a principal partner can do this.");
  const { data, error } = await db.from("matters").update({ office_id: orNull(v.office) }).eq("id", matterId).eq("firm_id", firmId).select("id");
  if (error) return officeError("Could not save the office", error);
  if (!data?.length) return fail("This case was not found.");
  revalidatePath("/", "layout");
  return { success: true };
}
