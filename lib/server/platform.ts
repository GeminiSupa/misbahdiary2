import "server-only";
import { plansDb } from "@/lib/server/firm-access";
import type { Plan, FirmPaymentMethod } from "@/lib/constants/plans";
import { notSetUp } from "@/lib/server/office";
import { pakistanDate } from "@/lib/time";

/** Everything here is for super admin pages, which check the visitor first. */

export type AdminFirm = {
  id: string; name: string; contact_email: string | null; contact_phone: string | null; address: string | null; created_at: string;
  owner_id: string | null; owner_name: string | null; owner_email: string | null;
  users: number; active_users: number; last_seen: string | null; cases: number; new_cases: number; clients: number; invoices: number;
  documents: number; storage_bytes: number; paid_total: number; paid_until: string | null;
  plan_id: string; plan_name: string; price_monthly: number; max_users: number; max_cases: number; max_storage_mb: number;
  features_off: string[]; paused: boolean;
  /** What was set for this firm alone. Empty values follow the plan. */
  own: { max_users: number | null; max_cases: number | null; max_storage_mb: number | null; features_on: string[]; features_off: string[]; note: string | null } | null;
  /** On a paid plan with no payment covering today. */
  payment_due: boolean;
  /** At or over a limit. */
  full: boolean;
  /** Nobody used it in the last 30 days. */
  quiet: boolean;
};

export type AdminUser = {
  id: string; full_name: string | null; email: string | null; phone: string | null; role: string | null; language: string | null;
  firm_id: string | null; firm_name: string | null; is_firm_owner: boolean; is_super_admin: boolean; is_blocked: boolean;
  is_portal_client: boolean; email_confirmed: boolean; sign_in_with: string; last_seen: string | null; created_at: string;
};

export type FirmPayment = {
  id: string; firm_id: string | null; firm_name: string; amount: number; method: FirmPaymentMethod; reference: string | null;
  paid_on: string; covers_until: string;
};

export const MONTH_MS = 30 * 86_400_000;
export const isRecent = (value: string | null) => Boolean(value && Date.now() - new Date(value).getTime() < MONTH_MS);

/** Null until the database update has been run. */
async function callAdmin<T>(name: string, args: Record<string, string | null>): Promise<T[] | null> {
  const { data, error } = await plansDb.rpc(name, args);
  if (notSetUp(error)) return null;
  if (error) throw new Error(`Could not load the figures: ${error.message}`);
  return data as T[];
}

export async function loadFirms(firmId: string | null = null): Promise<AdminFirm[] | null> {
  const firms = await callAdmin<AdminFirm>("admin_firms", { p_firm: firmId });
  const today = pakistanDate();
  const reached = (used: number, max: number) => max > 0 && used >= max;
  return firms?.map((firm) => ({
    ...firm,
    payment_due: firm.price_monthly > 0 && !firm.paused && (firm.paid_until ?? "") < today,
    full: reached(firm.users, firm.max_users) || reached(firm.cases, firm.max_cases) || reached(firm.storage_bytes / 1048576, firm.max_storage_mb),
    quiet: !isRecent(firm.last_seen) && !isRecent(firm.created_at),
  })) ?? null;
}

export const loadUsers = (filter: { user?: string; firm?: string } = {}) =>
  callAdmin<AdminUser>("admin_users", { p_user: filter.user ?? null, p_firm: filter.firm ?? null });

export async function loadPlans(): Promise<Plan[]> {
  const { data, error } = await plansDb.from("plans").select("id, name, price_monthly, max_users, max_cases, max_storage_mb, features_off, is_default").order("price_monthly").order("name");
  if (notSetUp(error)) return [];
  if (error) throw new Error(`Could not load the plans: ${error.message}`);
  return data as Plan[];
}

/** Newest first. All of them, because the totals are added up from this list. */
export async function loadPayments(firmId?: string): Promise<FirmPayment[] | null> {
  const payments: FirmPayment[] = [];
  for (let from = 0; ; from += 1000) {
    let query = plansDb.from("firm_payments").select("id, firm_id, firm_name, amount, method, reference, paid_on, covers_until")
      .order("paid_on", { ascending: false }).order("id").range(from, from + 999);
    if (firmId) query = query.eq("firm_id", firmId);
    const { data, error } = await query;
    if (notSetUp(error)) return null;
    if (error) throw new Error(`Could not load the payments: ${error.message}`);
    payments.push(...(data as FirmPayment[]));
    if (data.length < 1000) return payments;
  }
}

export type LogEntry = { id: string; action: string; details: Record<string, unknown> | null; created_at: string; user: { full_name: string | null } | null };

/** What happened: in one firm, by one person, or everything super admins did. */
export async function loadLog(filter: { firm?: string; user?: string }, limit: number): Promise<LogEntry[]> {
  let query = plansDb.from("audit_logs").select("id, action, details, created_at, user:profiles!audit_logs_user_id_fkey(full_name)").order("created_at", { ascending: false }).limit(limit);
  query = filter.firm ? query.eq("firm_id", filter.firm) : filter.user ? query.eq("user_id", filter.user) : query.like("action", "admin\\_%");
  const { data, error } = await query;
  if (error) throw new Error(`Could not load the log: ${error.message}`);
  return data as unknown as LogEntry[];
}

export const formatSize = (bytes: number) =>
  bytes >= 1_073_741_824 ? `${(bytes / 1_073_741_824).toFixed(1)} GB` : bytes > 0 ? `${Math.max(bytes / 1_048_576, 0.1).toFixed(1)} MB` : "0 MB";

export function moneyFigures(firms: AdminFirm[], payments: FirmPayment[]) {
  const month = pakistanDate().slice(0, 7);
  const sum = (amounts: number[]) => amounts.reduce((total, amount) => total + Number(amount), 0);
  return {
    thisMonth: sum(payments.filter((payment) => payment.paid_on.startsWith(month)).map((payment) => payment.amount)),
    total: sum(payments.map((payment) => payment.amount)),
    expected: sum(firms.filter((firm) => !firm.paused).map((firm) => firm.price_monthly)),
  };
}
