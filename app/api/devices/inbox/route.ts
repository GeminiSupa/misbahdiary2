import { NextResponse } from "next/server";
import { devicesDb, hashToken, runReminders, wordsFor } from "@/lib/server/push";
import { appToken } from "@/lib/validation/device";

export const dynamic = "force-dynamic";
const MAX_NOTICES = 5;

/** The Android app asks here every 15 minutes what is new for the person who turned alerts on. */
export async function POST(request: Request) {
  const token = appToken.safeParse(request.headers.get("authorization")?.replace(/^Bearer /, ""));
  if (!token.success) return NextResponse.json({ ok: false }, { status: 401 });
  const { data: device, error } = await devicesDb.from("push_devices").select("id, user_id, locale, seen_until").eq("token_hash", hashToken(token.data)).maybeSingle();
  if (error) return NextResponse.json({ ok: false }, { status: 500 });
  // Signed out, or moved to another account: the app then turns itself off.
  if (!device) return NextResponse.json({ ok: false }, { status: 401 });

  await runReminders(device.user_id);
  const now = new Date().toISOString();
  // Notices for the whole firm go to the phone of its owner only, as in lib/server/notifications.ts.
  const { data: firm } = await devicesDb.from("firms").select("id").eq("owner_id", device.user_id).limit(1).maybeSingle();
  let query = devicesDb.from("notifications").select("id, type, title, link").is("read_at", null).gt("created_at", device.seen_until).lte("created_at", now);
  query = firm ? query.or(`user_id.eq.${device.user_id},and(user_id.is.null,firm_id.eq.${firm.id})`) : query.eq("user_id", device.user_id);
  const { data: rows, error: readError } = await query.order("created_at", { ascending: false }).limit(MAX_NOTICES);
  if (readError) return NextResponse.json({ ok: false }, { status: 500 });
  await devicesDb.from("push_devices").update({ seen_until: now }).eq("id", device.id);
  return NextResponse.json({ notices: rows.map((row) => ({ id: row.id, ...wordsFor(row, device.locale) })) }, { headers: { "Cache-Control": "no-store" } });
}
