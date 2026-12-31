import { Metadata } from "next";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NewInvoiceSheet } from "@/components/billing/new-invoice-sheet";
import { InvoiceBoard } from "@/components/billing/invoice-board";
import { BillingStatsCards, type BillingStat } from "@/components/billing/billing-stats-cards";
import { buildAgingBuckets } from "@/lib/dashboard/metrics";
import { PaymentsCard } from "@/components/billing/payments-card";
import { AgingChartCard } from "@/components/billing/aging-chart-card";
import { invoiceDisplayStatus } from "@/lib/constants/invoices";
import type { BillableTime } from "@/components/billing/time-entry-picker";
import { formatDate, pakistanDate } from "@/lib/time";
import { formatMinutes } from "@/lib/validation/time-entry";
import { Banknote } from "lucide-react";
import { AppPageHero, AppPageShell } from "@/components/layout/app-page-shell";
import { getFirmPlace } from "@/lib/server/firm-place";
import { getT } from "#i18n";
import { pageMetadata } from "@/lib/i18n/metadata";
import { getFirmAccess } from "@/lib/server/firm-access";

export const generateMetadata = pageMetadata({
  title: "Billing",
});

export default async function BillingPage() {
  const t = await getT();
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/sign-in");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("firm_id, role")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.firm_id) {
    redirect("/onboarding");
  }

  const { data: firm } = await supabase.from("firms").select("owner_id").eq("id", profile.firm_id).maybeSingle();
  const canManage = firm?.owner_id === user.id || profile.role === "principal_partner";
  const paymentLinks = !(await getFirmAccess(profile.firm_id)).featuresOff.includes("payment_links");
  const today = pakistanDate();

  const { data: invoices } = await supabase
    .from("invoices")
    .select(
      `
        id,
        invoice_number,
        status,
        issue_date,
        due_date,
        subtotal,
        tax_amount,
        discount_amount,
        total_amount,
        amount_paid,
        notes,
        client_id,
        matter_id,
        client:clients ( id, full_name ),
        matter:matters (
          id,
          serial_number,
          case_number,
          court_name
        )
      `,
    )
    .eq("firm_id", profile.firm_id)
    .order("issue_date", { ascending: false });

  const { data: clients } = await supabase
    .from("clients")
    .select("id, full_name")
    .eq("firm_id", profile.firm_id)
    .order("full_name");

  const { data: matters } = await supabase
    .from("matters")
    .select("id, serial_number, case_number, court_name, client:clients ( full_name )")
    .eq("firm_id", profile.firm_id)
    .order("serial_number");

  const { data: timeEntries } = await supabase
    .from("time_entries")
    .select(
      `
        id,
        matter:matters ( serial_number, case_number, client_id ),
        matter_id,
        description,
        duration_minutes,
        amount,
        started_at,
        invoice_id
      `,
    )
    .eq("firm_id", profile.firm_id)
    .eq("billable", true)
    .not("ended_at", "is", null)
    .not("amount", "is", null)
    .order("started_at", { ascending: false });

  const toBillableTime = (entry: NonNullable<typeof timeEntries>[number]): BillableTime => ({
    id: entry.id,
    label: [
      entry.matter?.serial_number ?? entry.matter?.case_number ?? "Deleted matter",
      formatDate(entry.started_at),
      formatMinutes(entry.duration_minutes ?? 0),
      entry.description ?? "No description",
    ].join(", "),
    amount: Number(entry.amount ?? 0),
    clientId: entry.matter?.client_id ?? null,
    matterId: entry.matter_id,
  });
  const unbilledEntries = timeEntries?.filter((entry) => !entry.invoice_id).map(toBillableTime) ?? [];

  const linkedByInvoice = new Map<string, BillableTime[]>();
  timeEntries?.forEach((entry) => {
    if (!entry.invoice_id) return;
    linkedByInvoice.set(entry.invoice_id, [...(linkedByInvoice.get(entry.invoice_id) ?? []), toBillableTime(entry)]);
  });

  const invoiceItems =
    invoices?.map((invoice) => {
      // Get client name from invoice's direct client relationship
      const clientName = invoice.client?.full_name ?? "Unknown client";
      
      // Get matter label - prefer serial_number, then case_number
      const matterLabel = invoice.matter
        ? invoice.matter.serial_number ?? invoice.matter.case_number ?? null
        : null;
      
      return {
        id: invoice.id,
        invoiceNumber: invoice.invoice_number,
        status: invoice.status,
        displayStatus: invoiceDisplayStatus(invoice.status, invoice.due_date, today),
        issueDate: invoice.issue_date,
        dueDate: invoice.due_date,
        totalAmount: Number(invoice.total_amount ?? 0),
        amountPaid: Number(invoice.amount_paid ?? 0),
        clientName,
        matterLabel,
        clientId: invoice.client_id,
        matterId: invoice.matter_id ?? "",
        subtotal: Number(invoice.subtotal ?? 0),
        taxAmount: Number(invoice.tax_amount ?? 0),
        discountAmount: Number(invoice.discount_amount ?? 0),
        notes: (invoice as { notes?: string | null }).notes ?? "",
        timeEntryIds: linkedByInvoice.get(invoice.id)?.map((e) => e.id) ?? [],
        linkedTimeEntries: linkedByInvoice.get(invoice.id) ?? [],
      };
    }) ?? [];

  const clientOptions =
    clients?.map((client) => ({
      id: client.id,
      label: client.full_name ?? "Unnamed client",
    })) ?? [];

  const matterOptions =
    matters?.map((matter) => ({
      id: matter.id,
      label: `${matter.serial_number ?? matter.case_number ?? "Matter"} — ${matter.client?.full_name ?? matter.court_name ?? "—"}`,
    })) ?? [];


  const agingBuckets = buildAgingBuckets(invoices ?? []);

  const unpaid = invoiceItems.filter((invoice) => invoice.status === "sent" || invoice.status === "overdue");
  const balance = (items: typeof invoiceItems) =>
    items.reduce((sum, invoice) => sum + Math.max(invoice.totalAmount - invoice.amountPaid, 0), 0);
  const overdue = unpaid.filter((invoice) => invoice.displayStatus === "overdue");
  const weekAhead = pakistanDate(new Date().getTime() + 7 * 24 * 60 * 60 * 1000);
  const dueSoon = unpaid.filter(
    (invoice) => invoice.dueDate && invoice.dueDate >= today && invoice.dueDate <= weekAhead,
  );
  // Part payments count too, not only invoices that are fully paid.
  const collected = invoiceItems
    .filter((invoice) => invoice.status !== "void" && invoice.status !== "draft")
    .reduce((sum, invoice) => sum + invoice.amountPaid, 0);

  const { money } = await getFirmPlace();
  const whole = (amount: number) => money(Math.round(amount));
  const count = (items: unknown[]) => items.length === 1 ? t("1 invoice") : t("{0} invoices", [items.length]);

  const stats: BillingStat[] = [
    { label: "Outstanding", value: whole(balance(unpaid)), hint: count(unpaid), tab: "outstanding" },
    {
      label: "Overdue",
      value: whole(balance(overdue)),
      hint: count(overdue),
      tone: overdue.length > 0 ? "danger" : undefined,
      tab: "outstanding",
    },
    { label: "Due in 7 days", value: whole(balance(dueSoon)), hint: count(dueSoon), tab: "outstanding" },
    { label: "Collected", value: whole(collected), hint: "All time", tab: "paid" },
  ];

  return (
    <AppPageShell>
      <AppPageHero
        icon={<Banknote className="h-5 w-5" />}
        title={t("Billing")}
        actions={
          <NewInvoiceSheet
            clients={clientOptions}
            matters={matterOptions}
            unbilledTimeEntries={unbilledEntries}
          />
        }
      />

      <BillingStatsCards stats={stats} />

      <PaymentsCard />

      <section id="invoice-board" className="scroll-mt-20" aria-label={t("Invoices")}>
        <InvoiceBoard
          invoices={invoiceItems}
          clients={clientOptions}
          matters={matterOptions}
          unbilledTimeEntries={unbilledEntries}
          canManage={canManage}
          paymentLinks={paymentLinks}
        />
      </section>

      <AgingChartCard data={agingBuckets} />
    </AppPageShell>
  );
}
