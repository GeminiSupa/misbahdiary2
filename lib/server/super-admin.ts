import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSuperAdmin } from "@/lib/server/access-control";

/** The signed-in super admin's id, or null for everyone else. */
export async function getSuperAdminId(): Promise<string | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user && (await isSuperAdmin(user.id)) ? user.id : null;
}

/** For pages: sends everyone who is not a super admin away. */
export async function requireSuperAdmin(): Promise<string> {
  return (await getSuperAdminId()) ?? redirect("/dashboard");
}

/**
 * Records what a super admin did. It belongs to no firm, so firms do not see it
 * and it stays after a firm is deleted. Shown under Super Admin, Log.
 */
export async function logAdminAction(entry: { action: string; entityType: string; entityId?: string; details?: Record<string, unknown> }) {
  const userId = await getSuperAdminId();
  const from = await headers();
  const { error } = await (supabaseAdminClient as unknown as SupabaseClient).from("audit_logs").insert({
    firm_id: null,
    user_id: userId,
    action: entry.action,
    entity_type: entry.entityType,
    entity_id: entry.entityId ?? null,
    details: entry.details ?? null,
    ip_address: from.get("x-forwarded-for") ?? from.get("x-real-ip"),
    user_agent: from.get("user-agent"),
  });
  if (error) console.error("[Could not write the admin log]", error.message);
}

/** Every file under a folder. Storage lists one level at a time, 1000 entries per call. */
async function listFiles(bucket: string, folder: string): Promise<string[]> {
  const files: string[] = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await supabaseAdminClient.storage.from(bucket).list(folder, { limit: 1000, offset });
    if (error) throw error;
    for (const entry of data) {
      const path = `${folder}/${entry.name}`;
      // Folders have no id.
      if (entry.id) files.push(path);
      else files.push(...(await listFiles(bucket, path)));
    }
    if (data.length < 1000) return files;
  }
}

/** Removes a folder's files. Returns false if some may be left, so the admin can be told. */
export async function deleteFolder(bucket: string, folder: string): Promise<boolean> {
  try {
    const files = await listFiles(bucket, folder);
    for (let i = 0; i < files.length; i += 100) {
      const { error } = await supabaseAdminClient.storage.from(bucket).remove(files.slice(i, i + 100));
      if (error) throw error;
    }
    return true;
  } catch (error) {
    console.error(`[Could not delete all files in ${bucket}]`, error instanceof Error ? error.message : error);
    return false;
  }
}
