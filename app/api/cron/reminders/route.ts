import { NextResponse } from "next/server";
import { isCron } from "@/lib/server/cron";
import { runReminders } from "@/lib/server/push";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Supabase calls this every 15 minutes with CRON_SECRET (supabase/reminders-schedule.sql). */
export async function POST(request: Request) {
  if (!isCron(request)) return NextResponse.json({ error: "Not allowed" }, { status: 401 });
  const result = await runReminders();
  return result ? NextResponse.json(result) : NextResponse.json({ error: "Failed" }, { status: 500 });
}
