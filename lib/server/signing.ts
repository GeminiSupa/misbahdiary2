import "server-only";
import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabaseAdminClient } from "@/lib/supabase/admin";

export const CASE_FILES = "case_files";
/** The new tables are not in the generated database types yet. */
export const officeAdmin = supabaseAdminClient as unknown as SupabaseClient;
export const isToken = (token: unknown): token is string => typeof token === "string" && /^[A-Za-z0-9_-]{43}$/.test(token);
export const sha256 = (data: string | Uint8Array) => createHash("sha256").update(data).digest("hex");

/** The fingerprint covers the title too, so neither can change after sending. */
export const fingerprint = (title: string, content: string | Uint8Array) => sha256(`${title}\n${sha256(content)}`);

export type SignatureRequest = {
  id: string; firm_id: string; matter_id: string; created_by: string | null; access_token: string; title: string; body: string | null;
  storage_path: string | null; file_name: string | null; content_sha256: string; signer_name: string; signer_email: string | null;
  status: "sent" | "signed" | "declined" | "cancelled"; expires_at: string; viewed_at: string | null; finished_at: string | null;
  signed_name: string | null; signature_image: string | null; signed_ip: string | null; signed_device: string | null; decline_reason: string | null; created_at: string;
  firm: { name: string } | null;
};

const FIELDS = "id, firm_id, matter_id, created_by, access_token, title, body, storage_path, file_name, content_sha256, signer_name, signer_email, status, expires_at, viewed_at, finished_at, signed_name, signature_image, signed_ip, signed_device, decline_reason, created_at, firm:firms(name)";

export async function getSignatureRequest(token: string): Promise<SignatureRequest | null> {
  if (!isToken(token)) return null;
  const { data, error } = await officeAdmin.from("signature_requests").select(FIELDS).eq("access_token", token).maybeSingle();
  if (error) throw new Error(`Could not load the document: ${error.message}`);
  return data as unknown as SignatureRequest | null;
}

/** True when the document is still exactly what was sent. */
export async function isUnchanged(request: SignatureRequest) {
  let content: string | Uint8Array = request.body ?? "";
  if (request.storage_path) {
    const { data } = await officeAdmin.storage.from(CASE_FILES).download(request.storage_path);
    if (!data) return false;
    content = new Uint8Array(await data.arrayBuffer());
  }
  return fingerprint(request.title, content) === request.content_sha256;
}
