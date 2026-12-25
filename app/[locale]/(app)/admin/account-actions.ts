"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { supabaseAdminClient } from "@/lib/supabase/admin";
import { CARD_BUCKET, deleteCard } from "@/lib/server/lawyer-listings";
import { publicError } from "@/lib/server/public-error";
import { deleteFolder, getSuperAdminId, logAdminAction } from "@/lib/server/super-admin";

type Result = { success: boolean; message?: string };
const DENIED: Result = { success: false, message: "Access denied." };
const FILES_LEFT = " Some of the stored files could not be removed; delete them in Supabase Storage.";

/** Loads an account the admin may act on. Super admins are never a valid target. */
async function loadTarget(userId: string) {
  if (!z.uuid().safeParse(userId).success) return { error: "Account not found." };
  const { data: profile, error } = await supabaseAdminClient
    .from("profiles")
    .select("id, full_name, is_super_admin")
    .eq("id", userId)
    .maybeSingle();
  if (error) return { error: publicError("Could not load the account", error) };
  if (!profile) return { error: "Account not found." };
  if (profile.is_super_admin) return { error: "Super admin accounts cannot be blocked or deleted here." };
  return { profile };
}

export async function setUserBlocked(userId: string, blocked: boolean): Promise<Result> {
  if (!(await getSuperAdminId())) return DENIED;
  const { profile, error: targetError } = await loadTarget(userId);
  if (!profile) return { success: false, message: targetError };

  const { error } = await supabaseAdminClient.auth.admin.updateUserById(userId, {
    // About 100 years; Supabase has no "forever".
    ban_duration: blocked ? "876000h" : "none",
  });
  if (error) return { success: false, message: publicError("Could not update the account", error) };

  let message: string | undefined;
  if (blocked) {
    const { error: sessionError } = await supabaseAdminClient.rpc("admin_end_sessions", { p_user_id: userId });
    if (sessionError) {
      console.error("[Could not end sessions]", sessionError.message);
      message = "Blocked, but they may stay signed in for up to an hour.";
    }
    // A blocked lawyer must not stay in the public directory.
    const { data: listing } = await supabaseAdminClient
      .from("lawyer_listings")
      .select("id, revision, status, card_path")
      .eq("user_id", userId)
      .maybeSingle();
    if (listing && listing.status !== "suspended") {
      const { error: listingError } = await supabaseAdminClient
        .from("lawyer_listings")
        .update({ status: "suspended", review_note: "Account blocked.", licence_checked_at: null, card_path: null, revision: listing.revision + 1 })
        .eq("id", listing.id);
      if (listingError) {
        console.error("[Could not suspend listing]", listingError.message);
        message = "Blocked, but their public listing is still live. Suspend it under Lawyer Listings.";
      } else {
        await deleteCard(listing.card_path);
      }
      revalidatePath("/sitemap.xml");
    }
  }

  await logAdminAction({
    action: blocked ? "admin_user_blocked" : "admin_user_unblocked",
    entityType: "user",
    entityId: userId,
    details: { full_name: profile.full_name },
  });
  revalidatePath("/admin", "layout");
  return { success: true, message };
}

export async function deleteUserAccount(userId: string, confirmation: string): Promise<Result> {
  if (!(await getSuperAdminId())) return DENIED;
  if (confirmation.trim() !== "DELETE") return { success: false, message: "Type DELETE to confirm." };
  const { profile, error: targetError } = await loadTarget(userId);
  if (!profile) return { success: false, message: targetError };

  const { data: ownedFirms, error: firmError } = await supabaseAdminClient
    .from("firms")
    .select("name")
    .eq("owner_id", userId)
    .limit(1);
  if (firmError) return { success: false, message: publicError("Could not check the firm", firmError) };
  if (ownedFirms.length > 0) {
    return { success: false, message: `This person owns ${ownedFirms[0].name}. Block them, or delete the whole firm.` };
  }

  const { error } = await supabaseAdminClient.auth.admin.deleteUser(userId);
  if (error) return { success: false, message: publicError("Could not delete the account", error) };

  const filesGone = await deleteFolder(CARD_BUCKET, userId);
  await logAdminAction({
    action: "admin_user_deleted",
    entityType: "user",
    entityId: userId,
    details: { full_name: profile.full_name },
  });
  revalidatePath("/admin", "layout");
  revalidatePath("/sitemap.xml");
  return { success: true, message: filesGone ? undefined : `Account deleted.${FILES_LEFT}` };
}

/** Deletes one firm and its files. The caller has checked the admin and the confirmation. */
async function removeFirm(firm: { id: string; name: string }): Promise<Result & { filesLeft?: boolean; accounts?: number }> {
  const { data: members, error: memberError } = await supabaseAdminClient.from("profiles").select("id").eq("firm_id", firm.id);
  if (memberError) return { success: false, message: publicError("Could not load the firm's members", memberError) };

  // One database transaction: either everything goes or nothing does.
  const { data: accounts, error } = await supabaseAdminClient.rpc("admin_delete_firm", { p_firm_id: firm.id });
  if (error?.code === "42501") {
    return { success: false, message: "A super admin belongs to this firm, so it cannot be deleted." };
  }
  if (error) return { success: false, message: publicError("Could not delete the firm", error) };

  const filesGone = (
    await Promise.all([
      deleteFolder("case_files", firm.id),
      ...members.map((member) => deleteFolder(CARD_BUCKET, member.id)),
    ])
  ).every(Boolean);
  await logAdminAction({
    action: "admin_firm_deleted",
    entityType: "firm",
    entityId: firm.id,
    details: { name: firm.name, accounts },
  });
  return { success: true, filesLeft: !filesGone, accounts };
}

export async function deleteFirm(firmId: string, confirmation: string): Promise<Result> {
  if (!(await getSuperAdminId())) return DENIED;
  if (!z.uuid().safeParse(firmId).success) return { success: false, message: "Firm not found." };

  const { data: firm, error: loadError } = await supabaseAdminClient
    .from("firms")
    .select("id, name")
    .eq("id", firmId)
    .maybeSingle();
  if (loadError) return { success: false, message: publicError("Could not load the firm", loadError) };
  if (!firm) return { success: false, message: "Firm not found." };
  if (confirmation.trim() !== firm.name.trim()) return { success: false, message: "The firm name does not match." };

  const result = await removeFirm(firm);
  if (!result.success) return result;
  revalidatePath("/admin", "layout");
  revalidatePath("/sitemap.xml");
  return {
    success: true,
    message: `Firm and ${result.accounts} ${result.accounts === 1 ? "account" : "accounts"} deleted.${result.filesLeft ? FILES_LEFT : ""}`,
  };
}

const BULK_LIMIT = 50;

/** The ids to work on, or why not. The admin types the number too, so a wrong selection is noticed. */
function checkBulk(ids: string[], confirmation?: string): string | null {
  if (!z.array(z.uuid()).min(1).safeParse(ids).success || new Set(ids).size !== ids.length) return "Choose at least one.";
  if (ids.length > BULK_LIMIT) return `Choose ${BULK_LIMIT} or fewer at a time.`;
  if (confirmation !== undefined && confirmation.trim() !== `DELETE ${ids.length}`) return `Type DELETE ${ids.length} to confirm.`;
  return null;
}

/** One at a time, so one failure does not hide the others. */
async function forEachId(ids: string[], names: Map<string, string>, work: (id: string) => Promise<Result>, done: string): Promise<Result> {
  const failed: string[] = [];
  for (const id of ids) {
    const result = await work(id);
    if (!result.success) failed.push(`${names.get(id) ?? "?"}: ${result.message}`);
  }
  revalidatePath("/admin", "layout");
  revalidatePath("/sitemap.xml");
  const summary = `${done}: ${ids.length - failed.length} of ${ids.length}.`;
  return { success: failed.length === 0, message: [summary, ...failed].join("\n") };
}

export async function deleteFirms(ids: string[], confirmation: string): Promise<Result> {
  if (!(await getSuperAdminId())) return DENIED;
  const problem = checkBulk(ids, confirmation);
  if (problem) return { success: false, message: problem };
  const { data: firms, error } = await supabaseAdminClient.from("firms").select("id, name").in("id", ids);
  if (error) return { success: false, message: publicError("Could not load the firms", error) };
  const names = new Map(firms.map((firm) => [firm.id, firm.name]));
  return forEachId(ids, names, async (id) => (names.has(id) ? removeFirm({ id, name: names.get(id)! }) : { success: false, message: "Firm not found." }), "Deleted");
}

async function namesOf(ids: string[]) {
  const { data } = await supabaseAdminClient.from("profiles").select("id, full_name").in("id", ids);
  return new Map((data ?? []).map((person) => [person.id, person.full_name || "No name"]));
}

export async function deleteUsers(ids: string[], confirmation: string): Promise<Result> {
  if (!(await getSuperAdminId())) return DENIED;
  const problem = checkBulk(ids, confirmation);
  if (problem) return { success: false, message: problem };
  return forEachId(ids, await namesOf(ids), (id) => deleteUserAccount(id, "DELETE"), "Deleted");
}

export async function setUsersBlocked(ids: string[], blocked: boolean): Promise<Result> {
  if (!(await getSuperAdminId())) return DENIED;
  const problem = checkBulk(ids);
  if (problem) return { success: false, message: problem };
  return forEachId(ids, await namesOf(ids), (id) => setUserBlocked(id, blocked), blocked ? "Blocked" : "Unblocked");
}

const noticeSchema = z.object({
  audience: z.enum(["all", "firm", "user"]),
  targetId: z.uuid().nullable(),
  title: z.string().trim().min(3, "Write a title.").max(100),
  message: z.string().trim().min(3, "Write a message.").max(2000),
});
export type NoticeInput = z.infer<typeof noticeSchema>;

/** Puts a notice in the bell of each recipient. One row each, so one person reading it does not hide it from others. */
export async function sendNotice(input: NoticeInput): Promise<Result> {
  if (!(await getSuperAdminId())) return DENIED;
  const parsed = noticeSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: parsed.error.issues[0].message };
  const { audience, targetId, title, message } = parsed.data;
  if (audience !== "all" && !targetId) return { success: false, message: "Choose who should get it." };

  const recipients: { id: string; firm_id: string }[] = [];
  for (let from = 0; ; from += 1000) {
    let query = supabaseAdminClient
      .from("profiles")
      .select("id, firm_id")
      .not("firm_id", "is", null)
      .order("id")
      .range(from, from + 999);
    if (audience === "firm") query = query.eq("firm_id", targetId!);
    if (audience === "user") query = query.eq("id", targetId!);
    const { data, error } = await query;
    if (error) return { success: false, message: publicError("Could not load the recipients", error) };
    for (const { id, firm_id } of data) if (firm_id) recipients.push({ id, firm_id });
    if (data.length < 1000) break;
  }
  if (recipients.length === 0) {
    return { success: false, message: "Nobody to send to. Only people who belong to a firm can get notices." };
  }

  let sent = 0;
  for (let i = 0; i < recipients.length; i += 500) {
    const rows = recipients.slice(i, i + 500).map((recipient) => ({
      firm_id: recipient.firm_id,
      user_id: recipient.id,
      type: "admin_notice",
      title: `Lawyer Diary: ${title}`,
      message,
    }));
    const { error } = await supabaseAdminClient.from("notifications").insert(rows);
    if (error) {
      const reason = publicError("Could not send the notice", error);
      return { success: false, message: sent ? `Sent to ${sent} of ${recipients.length}, then it failed. Do not resend to everyone.` : reason };
    }
    sent += rows.length;
  }

  await logAdminAction({
    action: "admin_notice_sent",
    entityType: "notice",
    entityId: targetId ?? undefined,
    details: { audience, title, recipients: sent },
  });
  return { success: true, message: `Sent to ${sent} ${sent === 1 ? "person" : "people"}.` };
}
