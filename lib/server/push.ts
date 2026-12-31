import "server-only";
import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { sendNotification } from "web-push";
import { isLocale } from "@/lib/i18n/config";
import { translatorFor } from "@/lib/i18n/server";
import { PUSH_BODY, pushLink, pushTitle } from "@/lib/push-text";
import { getSiteUrl } from "@/lib/seo";
import { supabaseAdminClient } from "@/lib/supabase/admin";

// push_devices is newer than the generated types.
export const devicesDb = supabaseAdminClient as unknown as SupabaseClient;

export type Notice = { userId: string; type: string | null; title: string; link?: string | null };
type Device = { id: string; user_id: string; endpoint: string; p256dh: string; auth: string; locale: string };

export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export const wordsFor = (notice: Pick<Notice, "type" | "title" | "link">, locale: string) => {
  const t = translatorFor(isLocale(locale) ? locale : "en");
  return { title: t.msg(pushTitle(notice.type, notice.title)), body: t(PUSH_BODY), link: pushLink(notice.link), lang: t.locale };
};

function keys() {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim();
  const privateKey = process.env.VAPID_PRIVATE_KEY?.trim();
  return publicKey && privateKey ? { subject: process.env.VAPID_SUBJECT?.trim() || getSiteUrl(), publicKey, privateKey } : null;
}

/**
 * Shows notices on every browser these people turned alerts on for. The Android app asks for
 * its own (app/api/devices/inbox). Never throws: a failed push must not undo what caused it.
 */
export async function sendPush(notices: Notice[]) {
  const vapidDetails = keys();
  if (!vapidDetails || !notices.length) return 0;
  try {
    const { data, error } = await devicesDb
      .from("push_devices")
      .select("id, user_id, endpoint, p256dh, auth, locale")
      .eq("kind", "web")
      .in("user_id", [...new Set(notices.map((notice) => notice.userId))]);
    if (error) {
      console.error("[Could not load devices]", error.message);
      return 0;
    }
    const jobs = (data as Device[]).flatMap((device) => notices.filter((notice) => notice.userId === device.user_id).map((notice) => ({ device, notice })));
    const gone = new Set<string>();
    let sent = 0;
    for (let i = 0; i < jobs.length; i += 40) {
      await Promise.all(jobs.slice(i, i + 40).map(async ({ device, notice }) => {
        if (gone.has(device.id)) return;
        try {
          await sendNotification(
            { endpoint: device.endpoint, keys: { p256dh: device.p256dh, auth: device.auth } },
            JSON.stringify(wordsFor(notice, device.locale)),
            { vapidDetails, TTL: 60 * 60 * 24, urgency: notice.type?.endsWith("_reminder") ? "high" : "normal", timeout: 8000 },
          );
          sent += 1;
        } catch (problem) {
          const status = (problem as { statusCode?: number }).statusCode;
          // The browser took its permission back or no longer exists.
          if (status === 404 || status === 410) gone.add(device.id);
          else console.error("[Could not send a push]", status ?? (problem as Error).message);
        }
      }));
    }
    if (gone.size) await devicesDb.from("push_devices").delete().in("id", [...gone]);
    return sent;
  } catch (problem) {
    console.error("[Could not send pushes]", (problem as Error).message);
    return 0;
  }
}

/** Writes the reminders that are due, for everyone or for one person, and sends them to browsers. */
export async function runReminders(userId?: string) {
  const { data, error } = await devicesDb.rpc("create_due_reminders", userId ? { p_user: userId } : {});
  if (error) {
    console.error("[Could not create reminders]", error.message);
    return null;
  }
  const due = (data ?? []) as { person: string; kind: string; title: string; link: string | null }[];
  const pushed = await sendPush(due.map((row) => ({ userId: row.person, type: `${row.kind}_reminder`, title: row.title, link: row.link })));
  return { reminders: due.length, pushed };
}
