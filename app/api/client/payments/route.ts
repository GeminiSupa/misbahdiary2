import { NextResponse } from "next/server";
import { publicError } from "@/lib/server/public-error";
import { requireClientPortalAccess } from "@/lib/server/client-portal";
import { fetchPortalMatterIds } from "@/lib/server/client-portal-matters";

export async function GET() {
  try {
    const { db: supabase, client } = await requireClientPortalAccess();

    const matterIds = await fetchPortalMatterIds(supabase, client);

    const orParts: string[] = [`client_id.eq.${client.id}`];
    if (matterIds.length > 0) {
      orParts.push(`matter_id.in.(${matterIds.join(",")})`);
    }

    const { data: payments, error } = await supabase
      .from("invoices")
      .select(
        "id, case_id, matter_id, invoice_number, status, issue_date, due_date, paid_at, subtotal, tax_amount, discount_amount, total_amount, amount_paid, billing_currency, created_at",
      )
      .eq("firm_id", client.firm_id)
      // A draft is internal until the firm sends it.
      .neq("status", "draft")
      .or(orParts.join(","))
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ message: publicError("Failed to load payments", error) }, { status: 500 });
    }

    return NextResponse.json({ data: payments ?? [] });
  } catch (error) {
    const status = (error as Error & { status?: number }).status;
    if (status === 401 || status === 403) {
      return NextResponse.json({ message: status === 401 ? "Unauthorized." : "Forbidden." }, { status });
    }
    return NextResponse.json(
      { message: publicError("Something went wrong", error) },
      { status: 500 },
    );
  }
}
