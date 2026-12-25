"use server";

import { revalidatePath } from "next/cache";
import { recordInvoicePayment } from "@/app/[locale]/(app)/billing/actions";
import { getSiteUrl } from "@/lib/seo";
import { createAccessToken } from "@/lib/server/enquiries";
import { fail, getMember, officeError, type Result, type Values } from "@/lib/server/office";
import { officeAdmin } from "@/lib/server/signing";
import { whyMyFeatureOff } from "@/lib/server/firm-access";

/** The check digits catch a mistyped account number before a client pays into it. */
function validIban(iban: string) {
  if (!/^PK\d{2}[A-Z]{4}[A-Z0-9]{16}$/.test(iban)) return false;
  const digits = (iban.slice(4) + iban.slice(0, 4)).replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
  return [...digits].reduce((rest, digit) => (rest * 10 + Number(digit)) % 97, 0) === 1;
}

export async function savePaymentDetails(v: Values): Promise<Result> {
  const off = await whyMyFeatureOff("payment_links");
  if (off) return fail(off);
  const { db, firmId, isPrincipal } = await getMember();
  if (!isPrincipal) return fail("Only the firm owner or a principal partner can do this.");
  const clean = (value?: string) => (value ?? "").replace(/[\s-]/g, "").toUpperCase() || null;
  const row = {
    firm_id: firmId, account_title: (v.title ?? "").trim().slice(0, 120), raast_id: clean(v.raast), bank_name: (v.bank ?? "").trim().slice(0, 80) || null,
    iban: clean(v.iban), easypaisa: clean(v.easypaisa), jazzcash: clean(v.jazzcash), updated_at: new Date().toISOString(),
  };
  if (!row.account_title) return fail("Enter the name on the account.");
  if (row.iban && !validIban(row.iban)) return fail("This IBAN is not correct. Check every letter and number.");
  if (row.raast_id && !/^03\d{9}$/.test(row.raast_id) && !validIban(row.raast_id)) return fail("A Raast ID is a mobile number like 03001234567 or an IBAN.");
  if ([row.easypaisa, row.jazzcash].some((n) => n && !/^03\d{9}$/.test(n))) return fail("Enter mobile numbers like 03001234567.");
  if (!row.raast_id && !row.iban && !row.easypaisa && !row.jazzcash) return fail("Add at least one way to pay.");
  const { error } = await db.from("firm_payment_details").upsert(row, { onConflict: "firm_id" });
  if (error) return officeError("Could not save the payment details", error);
  revalidatePath("/billing");
  return { success: true };
}

export async function getPaymentLink(invoiceId: string): Promise<Result & { url?: string }> {
  const off = await whyMyFeatureOff("payment_links");
  if (off) return fail(off);
  const { db, firmId } = await getMember();
  const [{ data: details }, { data: invoice }, { data: link }] = await Promise.all([
    db.from("firm_payment_details").select("firm_id").eq("firm_id", firmId).maybeSingle(),
    db.from("invoices").select("id, status").eq("id", invoiceId).eq("firm_id", firmId).maybeSingle(),
    db.from("payment_links").select("access_token").eq("invoice_id", invoiceId).maybeSingle(),
  ]);
  if (!invoice || !["sent", "overdue"].includes(invoice.status)) return fail("Only a sent, unpaid invoice can have a payment link.");
  if (!details) return fail("First add how clients can pay you, at the top of Billing.");
  let token = link?.access_token as string | undefined;
  if (!token) {
    token = createAccessToken();
    const { error } = await officeAdmin.from("payment_links").insert({ invoice_id: invoiceId, firm_id: firmId, access_token: token });
    if (error) return officeError("Could not make the payment link", error);
  }
  return { success: true, url: `${getSiteUrl()}/pay/${token}` };
}

export async function decideClaim(id: string, received: boolean): Promise<Result> {
  const { db, firmId, userId } = await getMember();
  const { data: claim } = await db.from("payment_claims").select("id, invoice_id, amount").eq("id", id).eq("firm_id", firmId).maybeSingle();
  if (!claim) return fail("This payment was not found.");
  // Taking the claim first means two people cannot record it twice.
  const { data: taken, error } = await officeAdmin.from("payment_claims")
    .update({ status: received ? "confirmed" : "rejected", decided_by: userId, decided_at: new Date().toISOString() }).eq("id", id).eq("status", "waiting").select("id");
  if (error) return officeError("Could not save the payment", error);
  if (!taken?.length) return fail("Someone already answered this. Reload the page.");
  if (received) {
    const result = await recordInvoicePayment(claim.invoice_id, Number(claim.amount));
    if (!result.success) {
      await officeAdmin.from("payment_claims").update({ status: "waiting", decided_by: null, decided_at: null }).eq("id", id);
      return fail(result.message ?? "The payment was not saved. Please try again.");
    }
  }
  revalidatePath("/billing");
  return { success: true };
}
