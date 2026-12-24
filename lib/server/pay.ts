import "server-only";
import { isToken, officeAdmin } from "@/lib/server/signing";

export const PAY_METHODS = { raast: "Raast", bank: "Bank transfer", easypaisa: "Easypaisa", jazzcash: "JazzCash" } as const;
export type PayMethod = keyof typeof PAY_METHODS;

export async function getPayment(token: string) {
  if (!isToken(token)) return null;
  const { data: link, error } = await officeAdmin.from("payment_links").select("invoice_id, firm_id").eq("access_token", token).maybeSingle();
  if (error) throw new Error(`Could not load the invoice: ${error.message}`);
  if (!link) return null;
  const [invoice, firm, details, claims] = await Promise.all([
    officeAdmin.from("invoices").select("invoice_number, status, total_amount, amount_paid, due_date").eq("id", link.invoice_id).maybeSingle(),
    officeAdmin.from("firms").select("name").eq("id", link.firm_id).maybeSingle(),
    officeAdmin.from("firm_payment_details").select("account_title, raast_id, bank_name, iban, easypaisa, jazzcash").eq("firm_id", link.firm_id).maybeSingle(),
    officeAdmin.from("payment_claims").select("id, amount, method, reference, status, created_at").eq("invoice_id", link.invoice_id).order("created_at", { ascending: false }),
  ]);
  if (!invoice.data || invoice.data.status === "draft" || invoice.data.status === "void") return null;
  const d = details.data;
  const ways = ([["raast", d?.raast_id], ["bank", d?.iban], ["easypaisa", d?.easypaisa], ["jazzcash", d?.jazzcash]] as [PayMethod, string | null | undefined][]).filter(([, value]) => value) as [PayMethod, string][];
  return {
    ...link, invoice: invoice.data, firmName: firm.data?.name ?? "", accountTitle: d?.account_title ?? "", bankName: d?.bank_name ?? null, ways, claims: claims.data ?? [],
    left: Math.max(0, Math.round((Number(invoice.data.total_amount) - Number(invoice.data.amount_paid)) * 100) / 100),
  };
}
