"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, ReceiptText } from "lucide-react";
import { DeleteInvoiceButton, VoidInvoiceButton } from "@/components/billing/delete-invoice-button";
import { EditInvoiceSheet } from "@/components/billing/edit-invoice-sheet";
import { PaymentLinkButton } from "@/components/billing/payment-link-button";
import { RecordPaymentDialog } from "@/components/billing/record-payment-dialog";
import type { BillableTime } from "@/components/billing/time-entry-picker";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SearchInput } from "@/components/ui/search-input";
import { StatusPill, toneForStatus } from "@/components/ui/status-pill";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { invoiceStatusOptions } from "@/lib/constants/invoices";
import { formatDate } from "@/lib/time";
import { useFirmPlace } from "#firm-place";
import { useT } from "#i18n";

type Option = { id: string; label: string };
type TimeEntry = BillableTime;

type InvoiceRecord = {
  id: string;
  invoiceNumber: string;
  clientName: string;
  matterLabel: string | null;
  /** Status saved on the invoice. */
  status: string;
  /** Status to show: a sent invoice past its due date is overdue. */
  displayStatus: string;
  issueDate: string;
  dueDate: string | null;
  totalAmount: number;
  amountPaid: number;
  clientId: string;
  matterId: string;
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  notes: string;
  timeEntryIds: string[];
  linkedTimeEntries: TimeEntry[];
};

type InvoiceBoardProps = {
  invoices: InvoiceRecord[];
  clients: Option[];
  matters: Option[];
  unbilledTimeEntries: TimeEntry[];
  /** Firm owners and principal partners may edit, void and delete. */
  canManage: boolean;
  /** False when the firm's plan has no payment links. */
  paymentLinks: boolean;
};

const TABS = [
  { key: "outstanding", label: "Unpaid", statuses: ["sent", "overdue"], empty: "No unpaid invoices" },
  { key: "paid", label: "Paid", statuses: ["paid"], empty: "No paid invoices yet" },
  { key: "drafts", label: "Drafts", statuses: ["draft"], empty: "No drafts" },
  { key: "voided", label: "Void", statuses: ["void"], empty: "No void invoices" },
];

const statusLabel = new Map<string, string>(invoiceStatusOptions.map((option) => [option.value, option.label]));
export function InvoiceBoard({ invoices, ...shared }: InvoiceBoardProps) {
  const t = useT();
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("outstanding");

  // The summary tiles above open a tab here.
  useEffect(() => {
    const onTab = (event: Event) => setTab((event as CustomEvent<string>).detail);
    window.addEventListener("setInvoiceTab", onTab);
    return () => window.removeEventListener("setInvoiceTab", onTab);
  }, []);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return invoices;
    return invoices.filter((invoice) =>
      [invoice.invoiceNumber, invoice.clientName, invoice.matterLabel ?? ""].join(" ").toLowerCase().includes(needle),
    );
  }, [invoices, query]);

  if (invoices.length === 0) {
    return (
      <EmptyState
        icon={<ReceiptText />}
        title={t("No invoices yet")}
        description={t("Create an invoice to bill a client and follow what is paid and what is still owed.")}
      />
    );
  }

  return (
    <div className="space-y-3">
      <SearchInput
        value={query}
        onChange={setQuery}
        placeholder={t("Search client or invoice number")}
        className="lg:max-w-sm"
      />
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="grid w-full grid-cols-4 lg:w-[28rem]">
          {TABS.map((item) => (
            <TabsTrigger key={item.key} value={item.key} className="px-1.5">
              {t(item.label)}
            </TabsTrigger>
          ))}
        </TabsList>
        {TABS.map((item) => {
          const items = filtered.filter((invoice) => item.statuses.includes(invoice.status));
          return (
            <TabsContent key={item.key} value={item.key} className="mt-3 space-y-2.5">
              {items.length > 0 ? (items.map((invoice) => <InvoiceCard key={invoice.id} invoice={invoice} {...shared} />)) : (<EmptyState title={query ? t("No invoices match your search") : t(item.empty)} />)}
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}

function InvoiceCard({
  invoice,
  clients,
  matters,
  unbilledTimeEntries,
  canManage,
  paymentLinks,
}: { invoice: InvoiceRecord } & Omit<InvoiceBoardProps, "invoices">) {
  const t = useT();
  const { money } = useFirmPlace();
  const outstanding = Math.max(invoice.totalAmount - invoice.amountPaid, 0);
  const unpaid = invoice.status === "sent" || invoice.status === "overdue";
  const partlyPaid = unpaid && invoice.amountPaid > 0;

  return (
    <article className="sap-tile p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-semibold">{invoice.clientName}</h3>
          <p className="mt-0.5 truncate text-sm text-muted-foreground">
            {invoice.invoiceNumber}
            {invoice.matterLabel ? ` · ${invoice.matterLabel}` : ""}
          </p>
        </div>
        <StatusPill tone={toneForStatus(invoice.displayStatus)}>
          {t(statusLabel.get(invoice.displayStatus)) ?? t.msg(invoice.displayStatus)}
        </StatusPill>
      </div>

      <div className="mt-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <div>
          <p className="text-lg font-bold tabular-nums">{money(partlyPaid ? outstanding : invoice.totalAmount)}</p>
          {partlyPaid ? (<p className="text-sm text-muted-foreground">
              {t("left of {0}, {1} paid", [money(invoice.totalAmount), money(invoice.amountPaid)])}
            </p>) : null}
        </div>
        <p className="text-sm text-muted-foreground">
          {unpaid && invoice.dueDate ? t("Due {0}", [t.date(formatDate(invoice.dueDate))]) : t("Issued {0}", [t.date(formatDate(invoice.issueDate))])}
        </p>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-3 sm:flex sm:flex-wrap">
        {unpaid ? (<div className="col-span-2 grid sm:contents">
            <RecordPaymentDialog
            invoiceId={invoice.id}
            invoiceNumber={invoice.invoiceNumber}
            outstanding={outstanding}
            />
          </div>) : null}
        <Button variant="ghost" size="sm" asChild>
          <a href={`/api/invoices/${invoice.id}/pdf`} target="_blank" rel="noopener noreferrer">
            <Download className="h-4 w-4" />
            {t("PDF")}
          </a>
        </Button>
        {unpaid && paymentLinks ? <PaymentLinkButton invoiceId={invoice.id} invoiceNumber={invoice.invoiceNumber} /> : null}
        {canManage ? (<>
            <EditInvoiceSheet
              // A fresh form whenever the saved invoice changes.
              key={JSON.stringify(invoice)}
              invoiceId={invoice.id}
              invoice={{ ...invoice, status: invoice.status, dueDate: invoice.dueDate ?? "" }}
              clients={clients}
              matters={matters}
              unbilledTimeEntries={unbilledTimeEntries}
              linkedTimeEntries={invoice.linkedTimeEntries}
              variant="ghost"
            />
            <VoidInvoiceButton
              invoiceId={invoice.id}
              invoiceNumber={invoice.invoiceNumber}
              status={invoice.status}
              variant="ghost"
              className="text-destructive hover:text-destructive"
            />
            <DeleteInvoiceButton
              invoiceId={invoice.id}
              invoiceNumber={invoice.invoiceNumber}
              status={invoice.status}
              variant="ghost"
              className="text-destructive hover:text-destructive"
            />
          </>) : null}
      </div>
    </article>
  );
}
