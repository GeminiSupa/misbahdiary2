import { NextResponse } from "next/server";
import { publicError } from "@/lib/server/public-error";
import { getPlaceOfFirm } from "@/lib/server/firm-place";
import { requireClientPortalAccess } from "@/lib/server/client-portal";
import { fetchPortalLegacyCaseIds, fetchPortalMatterIds } from "@/lib/server/client-portal-matters";

export async function GET() {
  try {
    const { db: supabase, client } = await requireClientPortalAccess();

    const [matterIds, legacyCaseIds] = await Promise.all([
      fetchPortalMatterIds(supabase, client),
      fetchPortalLegacyCaseIds(supabase, client),
    ]);

    if (matterIds.length === 0 && legacyCaseIds.length === 0) {
      return NextResponse.json({ data: [] });
    }

    const orParts: string[] = [];
    if (matterIds.length > 0) {
      orParts.push(`matter_id.in.(${matterIds.join(",")})`);
    }
    if (legacyCaseIds.length > 0) {
      orParts.push(`case_id.in.(${legacyCaseIds.join(",")})`);
    }

    // Not the notes: those are the lawyer's own.
    const { data: hearings, error } = await supabase
      .from("hearings")
      // The kind of appointment is newer than some databases, so the columns are picked below.
      .select("*")
      .eq("firm_id", client.firm_id)
      .or(orParts.join(","))
      .order("scheduled_at", { ascending: false });

    if (error) {
      return NextResponse.json({ message: publicError("Failed to load hearings", error) }, { status: 500 });
    }

    const rows = (hearings ?? []).map((row) => ({
      id: row.id, case_id: row.case_id, matter_id: row.matter_id, scheduled_at: row.scheduled_at, status: row.status, location: row.location, judge: row.judge, created_at: row.created_at,
      kind: (row as { kind?: string | null }).kind ?? null,
    }));
    return NextResponse.json({ data: rows, zone: (await getPlaceOfFirm(client.firm_id)).zone });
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
