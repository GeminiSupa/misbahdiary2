"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { pkr } from "@/lib/money";
import { createNotification } from "@/lib/server/notifications";
import { fail, money, officeError, type Result, type Values } from "@/lib/server/office";
import { getPayment } from "@/lib/server/pay";
import { getClientIp, isRateLimited } from "@/lib/server/rate-limit";
import { officeAdmin } from "@/lib/server/signing";
import { pakistanDate } from "@/lib/time";

/** The client says they paid. Nothing counts as paid until the firm confirms it. */
export async function tellFirmIPaid(token: string, v: Values): Promise<Result> {
  const payment = await getPayment(token);
  if (!payment) return fail("This invoice was not found.");
  const ip = getClientIp(new Request("http://localhost", { headers: await headers() }));
  if ((await isRateLimited(`pay:${payment.invoice_id}`, 60 * 60, 5)) || (await isRateLimited(`pay-ip:${ip}`, 60 * 60, 20))) return fail("Too many requests. Please try again in an hour.");
  const amount = money(v.amount), reference = (v.reference ?? "").trim().slice(0, 60);
  if (!amount) return fail("Enter an amount greater than zero.");
  if (amount > payment.left) return fail(`Only ${pkr(payment.left)} is outstanding.`);
  if (reference.length < 3) return fail("Enter the transaction number from your bank or wallet.");
  if (!payment.ways.some(([way]) => way === v.method)) return fail("Choose how you paid.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v.date) || v.date > pakistanDate()) return fail("The date cannot be in the future.");
  const { error } = await officeAdmin.from("payment_claims").insert({ firm_id: payment.firm_id, invoice_id: payment.invoice_id, amount, method: v.method, reference, paid_on: v.date });
  if (error) return error.code === "23505" ? fail("You already sent this transaction number.") : officeError("Could not send the payment details", error);
  await createNotification({ firmId: payment.firm_id, title: `A client says they paid ${pkr(amount)}`, message: `Invoice ${payment.invoice.invoice_number}`, type: "billing", link: "/billing" })
    .catch((e) => console.error("[Could not tell the firm]", e));
  revalidatePath(`/pay/${token}`);
  return { success: true };
}
