export const invoiceStatusOptions = [
  { value: "draft", label: "Draft" },
  { value: "sent", label: "Sent" },
  { value: "paid", label: "Paid" },
  { value: "overdue", label: "Overdue" },
  { value: "void", label: "Void" },
] as const;

export type InvoiceStatusOption = (typeof invoiceStatusOptions)[number]["value"];


/** Nothing in the database flips an unpaid invoice to overdue, so it is worked out from the due date. */
export function invoiceDisplayStatus(status: string, dueDate: string | null, today: string): string {
  return status === "sent" && dueDate && dueDate.slice(0, 10) < today ? "overdue" : status;
}
