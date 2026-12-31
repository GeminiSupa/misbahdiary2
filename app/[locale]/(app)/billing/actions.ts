"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { supabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { invoiceStatusOptions } from "@/lib/constants/invoices";
import { getPlaceOfFirm } from "@/lib/server/firm-place";
import { createNotificationsForRecipients } from "@/lib/server/notifications";
import { getRecipientIdsForPreference } from "@/lib/server/preferences";
import { sendClientEmail, sendFirmEmailByPreference } from "@/lib/server/notification-email";
import { publicError } from "@/lib/server/public-error";

const invoiceSchema = z.object({
  invoiceNumber: z.string().min(1, "Invoice number is required"),
  clientId: z.string().uuid("Select a client"),
  matterId: z.string().uuid().optional().or(z.literal("")),
  status: z
    .enum(invoiceStatusOptions.map((option) => option.value) as [string, ...string[]])
    .default("draft"),
  issueDate: z.string().min(1, "Issue date is required"),
  dueDate: z.string().optional().or(z.literal("")),
  subtotal: z.coerce.number().min(0, "Subtotal cannot be negative"),
  taxAmount: z.coerce.number().min(0).optional().default(0),
  discountAmount: z.coerce.number().min(0).optional().default(0),
  notes: z.string().optional().or(z.literal("")),
  timeEntryIds: z.array(z.string().uuid()).optional(),
});

export type InvoiceFormValues = z.infer<typeof invoiceSchema>;

type ActionState = {
  success?: boolean;
  message?: string;
  fieldErrors?: Record<string, string[]>;
};

/** Totals are worked out here, never trusted from the browser. */
async function computeTotals(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  firmId: string,
  payload: z.output<typeof invoiceSchema>,
  invoiceId?: string,
): Promise<{ error: string } | { error?: undefined; subtotal: number; total: number }> {
  let timeEntriesTotal = 0;
  const ids = [...new Set(payload.timeEntryIds ?? [])];
  if (ids.length > 0) {
    const { data: entries, error } = await supabase
      .from("time_entries")
      .select("id, amount, billable, ended_at, invoice_id, matter_id")
      .eq("firm_id", firmId)
      .in("id", ids);
    if (error) return { error: publicError("Could not load the time entries", error) };
    const usable = entries.filter(
      (entry) => entry.ended_at && entry.billable && entry.amount !== null && (!entry.invoice_id || entry.invoice_id === invoiceId),
    );
    if (usable.length !== ids.length) {
      return { error: "Some of the time you chose was already billed, changed or removed. Reload the page and choose again." };
    }

    // One client must never be billed for work done for another.
    const matterIds = [...new Set(entries.flatMap((entry) => entry.matter_id ?? []))];
    if (matterIds.length > 0) {
      const { data: matters, error: mattersError } = await supabase
        .from("matters")
        .select("client_id")
        .eq("firm_id", firmId)
        .in("id", matterIds);
      if (mattersError) return { error: publicError("Could not check the time entries", mattersError) };
      if (matters.some((matter) => matter.client_id !== payload.clientId)) {
        return { error: "Some of the time you chose belongs to another client. Untick it, or change the client." };
      }
    }
    timeEntriesTotal = entries.reduce((sum, entry) => sum + Number(entry.amount), 0);
  }
  const subtotal = Math.round((payload.subtotal + timeEntriesTotal) * 100) / 100;
  const total = Math.round((subtotal + payload.taxAmount - payload.discountAmount) * 100) / 100;
  return { subtotal, total };
}

async function announceInvoice(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  firmId: string,
  invoiceId: string,
  payload: { invoiceNumber: string; clientId: string },
) {
  const recipients = await getRecipientIdsForPreference(supabase, firmId, "invoice_reminders");
  await createNotificationsForRecipients(
    {
      firmId,
      title: "Invoice issued",
      message: `Invoice ${payload.invoiceNumber} has been issued.`,
      type: "billing",
      link: "/billing",
      relatedEntity: "invoice",
      relatedId: invoiceId,
    },
    recipients,
  );

  // after() keeps the serverless function alive until the emails are out.
  after(() =>
    Promise.all([
      sendFirmEmailByPreference({
        firmId,
        preference: "invoice_reminders",
        subject: `Invoice issued (${payload.invoiceNumber})`,
        text: `Invoice ${payload.invoiceNumber} was issued.`,
        linkPath: "/billing",
      }),
      sendClientEmail({
        clientId: payload.clientId,
        subject: `Invoice ${payload.invoiceNumber} issued`,
        text: `A new invoice (${payload.invoiceNumber}) has been issued for you. Please check your client portal for details.`,
        linkPath: "/client/dashboard",
      }),
    ]),
  );
}

const DISCOUNT_TOO_LARGE: ActionState = {
  message: "Please review the highlighted fields.",
  fieldErrors: { discountAmount: ["The discount is larger than the invoice amount."] },
};

export async function createInvoice(values: InvoiceFormValues): Promise<ActionState> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/sign-in");
  }

  const parsed = invoiceSchema.safeParse(values);

  if (!parsed.success) {
    return {
      message: "Please review the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const payload = parsed.data;

  const { data: profile } = await supabase
    .from("profiles")
    .select("firm_id")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.firm_id) {
    return { message: "You must belong to a firm before creating invoices." };
  }

  const totals = await computeTotals(supabase, profile.firm_id, payload);
  if (totals.error !== undefined) return { message: totals.error };
  const { subtotal, total } = totals;
  if (total < 0) return DISCOUNT_TOO_LARGE;

  const { data: invoice, error: insertError } = await supabase
    .from("invoices")
    // Cast to any to avoid drift between runtime schema and generated types
    .insert({
      firm_id: profile.firm_id,
      client_id: payload.clientId,
      matter_id: payload.matterId ? payload.matterId : null,
      invoice_number: payload.invoiceNumber,
      status: payload.status as any,
      issue_date: payload.issueDate,
      due_date: payload.dueDate || null,
      subtotal,
      tax_amount: payload.taxAmount ?? 0,
      discount_amount: payload.discountAmount ?? 0,
      total_amount: total,
      ...(payload.status === "paid" ? { amount_paid: total, paid_at: new Date().toISOString() } : {}),
      billing_currency: (await getPlaceOfFirm(profile.firm_id)).currency,
      notes: payload.notes || null,
      created_by: user.id,
    } as any)
    .select("id")
    .single();

  if (insertError) {
    if (insertError.code === "23505") {
      return { message: "Invoice number already exists for this firm." };
    }
    return { message: publicError("Could not create invoice", insertError) };
  }

  // A void invoice charges nothing, so its time stays free for another invoice.
  const timeEntryIds = payload.status === "void" ? [] : [...new Set(payload.timeEntryIds ?? [])];
  if (timeEntryIds.length > 0) {
    // Only time still unbilled: two people may be invoicing at once.
    const { data: linked, error: linkError } = await supabase
      .from("time_entries")
      .update({ invoice_id: invoice.id })
      .eq("firm_id", profile.firm_id)
      .is("invoice_id", null)
      .in("id", timeEntryIds)
      .select("id");
    if (linkError || linked.length !== timeEntryIds.length) {
      // Deleting the invoice also frees any time that was linked to it.
      // The server does this: deleting invoices is for principals, but this one was never finished.
      await supabaseAdminClient.from("invoices").delete().eq("id", invoice.id).eq("firm_id", profile.firm_id).eq("created_by", user.id);
      return { message: "Some of the time you chose was just billed by someone else. Reload the page and try again." };
    }
  }

  // A draft is internal: nobody is told about it until it is sent.
  if (payload.status !== "draft" && payload.status !== "void") {
    await announceInvoice(supabase, profile.firm_id, invoice.id, payload);
  }

  revalidatePath("/billing");
  revalidatePath("/cases");

  return { success: true };
}

export async function recordInvoicePayment(
  invoiceId: string,
  amount?: number,
): Promise<ActionState> {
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
    .select("firm_id")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.firm_id) {
    return { message: "Join or create a firm before updating invoices." };
  }

  const { data: invoice } = await supabase
    .from("invoices")
    .select("id, client_id, status, total_amount, amount_paid, invoice_number")
    .eq("id", invoiceId)
    .eq("firm_id", profile.firm_id)
    .maybeSingle();

  if (!invoice) {
    return { message: "Invoice not found." };
  }

  if (invoice.status === "paid" || invoice.status === "void") {
    return { message: `This invoice is already ${invoice.status === "void" ? "void" : "paid"}.` };
  }

  const { money } = await getPlaceOfFirm(profile.firm_id);
  const total = Number(invoice.total_amount ?? 0);
  const alreadyPaid = Number(invoice.amount_paid ?? 0);
  const outstanding = Math.max(total - alreadyPaid, 0);
  const received = amount ?? outstanding;
  if (!Number.isFinite(received) || received < 0 || (received === 0 && outstanding > 0)) {
    return { message: "Enter an amount greater than zero." };
  }
  if (received > outstanding) {
    return { message: `Only ${money(outstanding)} is outstanding on this invoice.` };
  }

  const amountPaid = alreadyPaid + received;
  const settled = amountPaid >= total;
  const receivedLabel = money(received);
  const summary = settled
    ? `Invoice ${invoice.invoice_number} is now fully paid.`
    : `${receivedLabel} received for invoice ${invoice.invoice_number}. ${money(total - amountPaid)} is still outstanding.`;

  let update = supabase
    .from("invoices")
    .update({
      // A part payment on a draft means it has been issued.
      status: settled ? "paid" : invoice.status === "draft" ? "sent" : invoice.status,
      amount_paid: amountPaid,
      paid_at: settled ? new Date().toISOString() : null,
    })
    .eq("id", invoiceId)
    .eq("firm_id", profile.firm_id);

  // Two people saving at once must not overwrite each other's payment.
  update = invoice.amount_paid === null ? update.is("amount_paid", null) : update.eq("amount_paid", invoice.amount_paid);
  const { data: updated, error: updateError } = await update.select("id");

  if (updateError) {
    return { message: publicError("Unable to record payment", updateError) };
  }

  if (!updated?.length) {
    return { message: "This invoice changed while you were saving. Reload the page and try again." };
  }

  const recipients = await getRecipientIdsForPreference(
    supabase,
    profile.firm_id,
    "invoice_reminders",
  );

  await createNotificationsForRecipients({
    firmId: profile.firm_id,
    title: settled ? "Invoice paid" : "Part payment received",
    message: summary,
    type: "billing",
    link: "/billing",
    relatedEntity: "invoice",
    relatedId: invoiceId,
  }, recipients);

  after(() =>
    Promise.all([
      sendFirmEmailByPreference({
        firmId: profile.firm_id as string,
        preference: "invoice_reminders",
        subject: `${settled ? "Invoice paid" : "Part payment received"} (${invoice.invoice_number})`,
        text: summary,
        linkPath: "/billing",
      }),
      sendClientEmail({
        clientId: invoice.client_id,
        subject: `Payment received for invoice ${invoice.invoice_number}`,
        text: summary,
        linkPath: "/client/dashboard",
      }),
    ]),
  );

  revalidatePath("/billing");
  revalidatePath("/dashboard");

  return { success: true };
}

export async function updateInvoice(
  invoiceId: string,
  values: InvoiceFormValues,
): Promise<ActionState> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/sign-in");
  }

  const parsed = invoiceSchema.safeParse(values);

  if (!parsed.success) {
    return {
      message: "Please review the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const payload = parsed.data;

  const { data: profile } = await supabase
    .from("profiles")
    .select("firm_id, role")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.firm_id) {
    return { message: "You must belong to a firm before updating invoices." };
  }

  const { data: firm } = await supabase
    .from("firms")
    .select("owner_id")
    .eq("id", profile.firm_id)
    .maybeSingle();

  const isOwner = firm?.owner_id === user.id;
  const canEdit = isOwner || profile.role === "principal_partner";

  if (!canEdit) {
    return { message: "Only Firm Owners and Principal Partners can edit invoices." };
  }

  const { data: existingInvoice } = await supabase
    .from("invoices")
    .select("id, firm_id, invoice_number, status")
    .eq("id", invoiceId)
    .eq("firm_id", profile.firm_id)
    .maybeSingle();

  if (!existingInvoice) {
    return { message: "Invoice not found or you do not have access." };
  }

  if (payload.invoiceNumber !== existingInvoice.invoice_number) {
    const { data: duplicateCheck } = await supabase
      .from("invoices")
      .select("id")
      .eq("firm_id", profile.firm_id)
      .eq("invoice_number", payload.invoiceNumber)
      .neq("id", invoiceId)
      .maybeSingle();

    if (duplicateCheck) {
      return { message: "Invoice number already exists for this firm." };
    }
  }

  const totals = await computeTotals(supabase, profile.firm_id, payload, invoiceId);
  if (totals.error !== undefined) return { message: totals.error };
  const { subtotal, total } = totals;
  if (total < 0) return DISCOUNT_TOO_LARGE;

  const { error: updateError } = await supabase
    .from("invoices")
    .update({
      client_id: payload.clientId,
      matter_id: payload.matterId ? payload.matterId : null,
      invoice_number: payload.invoiceNumber,
      status: payload.status as any,
      issue_date: payload.issueDate,
      due_date: payload.dueDate || null,
      subtotal,
      tax_amount: payload.taxAmount ?? 0,
      discount_amount: payload.discountAmount ?? 0,
      total_amount: total,
      ...(payload.status === "paid" && existingInvoice.status !== "paid"
        ? { amount_paid: total, paid_at: new Date().toISOString() }
        : {}),
      notes: payload.notes || null,
    } as any)
    .eq("id", invoiceId)
    .eq("firm_id", profile.firm_id);

  if (updateError) {
    return { message: publicError("Could not update invoice", updateError) };
  }

  // A void invoice charges nothing, so its time goes back to unbilled.
  const newTimeEntryIds = new Set(payload.status === "void" ? [] : (payload.timeEntryIds ?? []));
  const { data: previouslyLinked } = await supabase
    .from("time_entries")
    .select("id")
    .eq("invoice_id", invoiceId)
    .eq("firm_id", profile.firm_id);

  const toUnlink = previouslyLinked?.filter((e) => !newTimeEntryIds.has(e.id)).map((e) => e.id) ?? [];
  if (toUnlink.length > 0) {
    await supabase
      .from("time_entries")
      .update({ invoice_id: null } as any)
      .in("id", toUnlink);
  }

  if (newTimeEntryIds.size > 0) {
    await supabase
      .from("time_entries")
      .update({ invoice_id: invoiceId } as any)
      .in("id", Array.from(newTimeEntryIds))
      .eq("firm_id", profile.firm_id);
  }

  if (existingInvoice.status === "draft" && payload.status !== "draft" && payload.status !== "void") {
    await announceInvoice(supabase, profile.firm_id, invoiceId, payload);
  }

  revalidatePath("/billing");

  return { success: true };
}

export async function deleteInvoice(invoiceId: string): Promise<ActionState> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/sign-in");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("firm_id, role")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.firm_id) {
    return { message: "Join or create a firm before managing invoices." };
  }

  // Check permissions - only Firm Owners and Principal Partners can delete invoices
  const { data: firm } = await supabase
    .from("firms")
    .select("owner_id")
    .eq("id", profile.firm_id)
    .maybeSingle();

  const isOwner = firm?.owner_id === user.id;
  const canDelete = isOwner || profile.role === "principal_partner";

  if (!canDelete) {
    return { message: "Only Firm Owners and Principal Partners can delete invoices." };
  }

  // Check if invoice exists and belongs to the firm
  const { data: invoice } = await supabase
    .from("invoices")
    .select("id, firm_id, status, invoice_number")
    .eq("id", invoiceId)
    .eq("firm_id", profile.firm_id)
    .maybeSingle();

  if (!invoice) {
    return { message: "Invoice not found or you do not have access." };
  }

  // Only allow deletion of draft invoices
  if (invoice.status !== "draft") {
    return {
      message: `Cannot delete invoice. Only draft invoices can be deleted. This invoice is ${invoice.status}. To remove a sent or paid invoice, mark it as void instead.`,
    };
  }

  // Unlink associated time entries
  await supabase
    .from("time_entries")
    .update({ invoice_id: null })
    .eq("invoice_id", invoiceId);

  // Delete invoice
  const { error: deleteError } = await supabase
    .from("invoices")
    .delete()
    .eq("id", invoiceId)
    .eq("firm_id", profile.firm_id);

  if (deleteError) {
    return { message: publicError("Could not delete invoice", deleteError) };
  }

  revalidatePath("/billing");
  revalidatePath("/dashboard");

  return { success: true };
}

export async function voidInvoice(invoiceId: string): Promise<ActionState> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/sign-in");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("firm_id, role")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.firm_id) {
    return { message: "Join or create a firm before managing invoices." };
  }

  // Check permissions - only Firm Owners and Principal Partners can void invoices
  const { data: firm } = await supabase
    .from("firms")
    .select("owner_id")
    .eq("id", profile.firm_id)
    .maybeSingle();

  const isOwner = firm?.owner_id === user.id;
  const canVoid = isOwner || profile.role === "principal_partner";

  if (!canVoid) {
    return { message: "Only Firm Owners and Principal Partners can void invoices." };
  }

  // Check if invoice exists and belongs to the firm
  const { data: invoice } = await supabase
    .from("invoices")
    .select("id, firm_id, status, invoice_number")
    .eq("id", invoiceId)
    .eq("firm_id", profile.firm_id)
    .maybeSingle();

  if (!invoice) {
    return { message: "Invoice not found or you do not have access." };
  }

  // Cannot void already voided invoices
  if (invoice.status === "void") {
    return { message: "Invoice is already voided." };
  }

  // Update invoice status to void
  const { error: updateError } = await supabase
    .from("invoices")
    .update({ status: "void" })
    .eq("id", invoiceId)
    .eq("firm_id", profile.firm_id);

  if (updateError) {
    return { message: publicError("Could not void invoice", updateError) };
  }

  // Nothing was charged, so the time can go on another invoice.
  const { error: timeError } = await supabase
    .from("time_entries")
    .update({ invoice_id: null })
    .eq("invoice_id", invoiceId)
    .eq("firm_id", profile.firm_id);
  if (timeError) console.error("[Could not free the time on a void invoice]", timeError.message);

  revalidatePath("/billing");
  revalidatePath("/dashboard");

  return { success: true };
}
