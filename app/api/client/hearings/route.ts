import { NextResponse } from "next/server";
import { publicError } from "@/lib/server/public-error";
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
      .select("id, case_id, matter_id, scheduled_at, status, location, judge, created_at")
      .eq("firm_id", client.firm_id)
      .or(orParts.join(","))
      .order("scheduled_at", { ascending: false });

    if (error) {
      return NextResponse.json({ message: publicError("Failed to load hearings", error) }, { status: 500 });
    }

    return NextResponse.json({ data: hearings ?? [] });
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
