import { NextRequest, NextResponse } from "next/server";
import { Document, renderToBuffer } from "@react-pdf/renderer";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { InvoicePdfDocument } from "@/lib/pdf/invoice-pdf";
import { createElement, type ComponentProps, type ReactElement } from "react";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const dateFormatter = new Intl.DateTimeFormat("en-PK", { dateStyle: "medium", timeZone: "Asia/Karachi" });

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const invoiceId = id;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("firm_id")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.firm_id) {
    return NextResponse.json({ message: "Firm access required" }, { status: 403 });
  }

  const { data: invoice } = await supabase
    .from("invoices")
    .select(
      `
        id,
        firm_id,
        client_id,
        invoice_number,
        issue_date,
        due_date,
        subtotal,
        tax_amount,
        discount_amount,
        total_amount,
        amount_paid,
        notes,
        client:clients ( full_name, email, phone ),
        firm:firms ( name, address ),
        matter:matters ( serial_number, case_number, court_name )
      `,
    )
    .eq("id", invoiceId)
    .eq("firm_id", profile.firm_id)
    .maybeSingle();

  if (!invoice) {
    return NextResponse.json({ message: "Invoice not found" }, { status: 404 });
  }

  // Add error handling for PDF generation
  try {

  const { data: timeEntries } = await supabase
    .from("time_entries")
    .select("description, amount")
    .eq("invoice_id", invoiceId)
    .eq("firm_id", profile.firm_id);

  const lineItems = (timeEntries ?? []).map((entry, index) => ({
    label: entry.description ?? `Time entry ${index + 1}`,
    amount: Number(entry.amount ?? 0),
  }));

  if (lineItems.length === 0) {
    lineItems.push({ label: "Professional services", amount: Number(invoice.subtotal ?? 0) });
  }

  const issueDateFormatted = invoice.issue_date
    ? dateFormatter.format(new Date(invoice.issue_date))
    : "-";
  const dueDateFormatted = invoice.due_date ? dateFormatter.format(new Date(invoice.due_date)) : null;

  const pdfElement = createElement(InvoicePdfDocument, {
    firmName: invoice.firm?.name ?? "Lawyer Diary",
    firmAddress: invoice.firm?.address ?? undefined,
    invoiceNumber: invoice.invoice_number,
    issueDate: issueDateFormatted,
    dueDate: dueDateFormatted ?? undefined,
    clientName: invoice.client?.full_name ?? "Client",
    clientEmail: invoice.client?.email ?? undefined,
    clientPhone: invoice.client?.phone ?? undefined,
    notes: invoice.notes ?? undefined,
    matterReference:
      invoice.matter?.serial_number ?? invoice.matter?.case_number ?? invoice.matter?.court_name ?? undefined,
    subtotal: Number(invoice.subtotal ?? 0),
    taxAmount: Number(invoice.tax_amount ?? 0),
    discountAmount: Number(invoice.discount_amount ?? 0),
    totalAmount: Number(invoice.total_amount ?? 0),
    amountPaid: Number(invoice.amount_paid ?? 0),
    lineItems,
  });

    const pdfBuffer = await renderToBuffer(
      pdfElement as unknown as ReactElement<ComponentProps<typeof Document>>,
    );

    return new NextResponse(new Uint8Array(pdfBuffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="invoice-${invoice.invoice_number}.pdf"`,
        "Cache-Control": "private, max-age=0, must-revalidate",
        "Content-Length": pdfBuffer.length.toString(),
      },
    });
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.error("Error generating invoice PDF:", error);
    }
    return NextResponse.json(
      { message: "Failed to generate PDF", error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
}
