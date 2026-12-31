// Not "use server": that would let any visitor write notifications to any firm.
import "server-only";
import { after } from "next/server";
import { devicesDb, sendPush } from "@/lib/server/push";
import { supabaseAdminClient } from "@/lib/supabase/admin";

type NotificationPayload = {
  firmId: string;
  title: string;
  message?: string | null;
  type?: string;
  userId?: string | null;
  link?: string | null;
  relatedEntity?: string | null;
  relatedId?: string | null;
};

const toRow = (payload: NotificationPayload) => ({
  firm_id: payload.firmId,
  title: payload.title,
  message: payload.message ?? null,
  type: payload.type ?? "info",
  user_id: payload.userId ?? null,
  link: payload.link ?? null,
  related_entity: payload.relatedEntity ?? null,
  related_id: payload.relatedId ?? null,
});

async function save(payloads: NotificationPayload[]) {
  const { error } = await supabaseAdminClient.from("notifications").insert(payloads.map(toRow));
  if (error) {
    console.error("[Could not save a notification]", error.message);
    return;
  }
  after(async () => {
    // A notice for the whole firm goes to the phone of its owner only.
    const forFirm = payloads.filter((payload) => !payload.userId);
    const { data: firms } = forFirm.length ? await supabaseAdminClient.from("firms").select("id, owner_id").in("id", forFirm.map((payload) => payload.firmId)) : { data: [] };
    const owner = new Map((firms ?? []).map((firm) => [firm.id, firm.owner_id]));
    await sendPush(payloads.flatMap(({ userId, firmId, type = "info", title, link }) => {
      const person = userId ?? owner.get(firmId);
      return person ? [{ userId: person, type, title, link }] : [];
    }));
  });
}

export const createNotification = (payload: NotificationPayload) => save([payload]);

export const createNotificationsForRecipients = (payload: Omit<NotificationPayload, "userId">, recipientIds: string[]) =>
  save(recipientIds.length ? recipientIds.map((userId) => ({ ...payload, userId })) : [payload]);

/** Tells someone that a message came, unless they turned that off. */
export async function notifyOfMessage(payload: NotificationPayload & { userId: string }) {
  const { data } = await devicesDb.from("notification_preferences").select("*").eq("profile_id", payload.userId).maybeSingle();
  if (data?.message_alerts === false) return;
  await createNotification(payload);
}

/** Tells the client of a case, when they use the portal. */
export async function notifyClient(clientId: string, payload: Omit<NotificationPayload, "userId">) {
  const { data } = await supabaseAdminClient.from("clients").select("auth_user_id, firm_id, portal_enabled").eq("id", clientId).eq("firm_id", payload.firmId).maybeSingle();
  if (data?.auth_user_id && data.portal_enabled) await createNotification({ ...payload, userId: data.auth_user_id });
}
