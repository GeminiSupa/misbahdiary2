import { NextResponse } from "next/server";
import { z } from "zod";
import { requireClientPortalAccess } from "@/lib/server/client-portal";

const refuse = (error: unknown) => {
  const status = (error as { status?: number }).status;
  if (status !== 401 && status !== 403) console.error("[Client notifications]", error);
  return NextResponse.json({ message: "Something went wrong" }, { status: status ?? 500 });
};

/** The client's own notifications, and only those written to them by name. */
export async function GET() {
  try {
    const { db, client, user } = await requireClientPortalAccess();
    const { data, error } = await db
      .from("notifications")
      .select("id, title, message, link, created_at, read_at")
      .eq("firm_id", client.firm_id)
      .eq("user_id", user.id)
      .is("read_at", null)
      .order("created_at", { ascending: false })
      .limit(30);
    if (error) throw error;
    return NextResponse.json({ data: data.map(({ created_at, read_at, ...row }) => ({ ...row, createdAt: created_at, readAt: read_at })) });
  } catch (error) {
    return refuse(error);
  }
}

export async function POST(request: Request) {
  const parsed = z.object({ ids: z.array(z.uuid()).min(1).max(30) }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Something went wrong" }, { status: 400 });
  try {
    const { db, client, user } = await requireClientPortalAccess();
    const { error } = await db.from("notifications").update({ read_at: new Date().toISOString() }).eq("firm_id", client.firm_id).eq("user_id", user.id).in("id", parsed.data.ids);
    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (error) {
    return refuse(error);
  }
}
