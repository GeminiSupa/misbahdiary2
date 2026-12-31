import type { SupabaseClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { requireClientPortalAccess } from "@/lib/server/client-portal";
import { fetchPortalMatterIds } from "@/lib/server/client-portal-matters";
import { notSetUp } from "@/lib/server/office";

/** Deadlines and papers the lawyer chose to share with this client. Not the notes: those are the lawyer's own. */
export async function GET() {
  try {
    const { db, client } = await requireClientPortalAccess();
    const matters = await fetchPortalMatterIds(db, client);
    if (!matters.length) return NextResponse.json({ deadlines: [], papers: [] });
    // Both tables are newer than the generated types.
    const tables = db as unknown as SupabaseClient;
    const shared = (table: string, columns: string) => tables.from(table).select(columns).eq("firm_id", client.firm_id).in("matter_id", matters).eq("share_with_client", true);
    const [deadlines, papers] = await Promise.all([
      shared("matter_deadlines", "id, title, due_on").is("done_at", null).order("due_on").limit(50),
      shared("matter_checklist", "id, title, needs_translation").in("status", ["needed", "asked"]).order("created_at").limit(100),
    ]);
    const error = deadlines.error ?? papers.error;
    if (error && !notSetUp(error)) throw error;
    return NextResponse.json({ deadlines: deadlines.data ?? [], papers: papers.data ?? [] });
  } catch (error) {
    const status = (error as { status?: number }).status;
    if (status !== 401 && status !== 403) console.error("[Client to-do list]", error);
    return NextResponse.json({ message: "Something went wrong" }, { status: status ?? 500 });
  }
}
