import { NextResponse } from "next/server";
import { devicesDb, hashToken } from "@/lib/server/push";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { deviceIdSchema, deviceSchema } from "@/lib/validation/device";

const MAX_DEVICES = 10;
const no = (status: number) => NextResponse.json({ ok: false }, { status });

async function getUserId() {
  const { data } = await (await createSupabaseServerClient()).auth.getUser();
  return data.user?.id;
}

/** Turns alerts on for this browser or phone. One that belonged to someone else moves to the person signed in now. */
export async function POST(request: Request) {
  const parsed = deviceSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return no(400);
  const userId = await getUserId();
  if (!userId) return no(401);
  const input = parsed.data;
  const device = input.kind === "web"
    ? { kind: "web", endpoint: input.endpoint, p256dh: input.p256dh, auth: input.auth }
    : { kind: "android", token_hash: hashToken(input.token) };
  const { error } = await devicesDb
    .from("push_devices")
    .upsert({ ...device, user_id: userId, locale: input.locale, seen_until: new Date().toISOString() }, { onConflict: input.kind === "web" ? "endpoint" : "token_hash" });
  if (error) {
    console.error("[Could not save a device]", error.message);
    return no(500);
  }
  // Old phones and browsers drop off by themselves.
  const { data: old } = await devicesDb.from("push_devices").select("id").eq("user_id", userId).order("seen_until", { ascending: false }).range(MAX_DEVICES, MAX_DEVICES + 50);
  if (old?.length) await devicesDb.from("push_devices").delete().in("id", old.map((row) => row.id));
  return NextResponse.json({ ok: true });
}

/** Turns them off. Knowing the secret address or token is enough, so it also works when the session has ended. */
export async function DELETE(request: Request) {
  const parsed = deviceIdSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return no(400);
  const [column, value] = "token" in parsed.data ? ["token_hash", hashToken(parsed.data.token)] : ["endpoint", parsed.data.endpoint];
  const { error } = await devicesDb.from("push_devices").delete().eq(column, value);
  return error ? no(500) : NextResponse.json({ ok: true });
}
