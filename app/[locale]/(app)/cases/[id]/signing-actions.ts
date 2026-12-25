"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { sendEmail } from "@/lib/email/service";
import { getSiteUrl } from "@/lib/seo";
import { createAccessToken } from "@/lib/server/enquiries";
import { fail, getMember, officeError, type Result, type Values } from "@/lib/server/office";
import { isRateLimited } from "@/lib/server/rate-limit";
import { CASE_FILES, fingerprint, officeAdmin } from "@/lib/server/signing";
import { whyMyFeatureOff } from "@/lib/server/firm-access";

const DAYS = 14;

/** RLS decides whether this person can see the case; the record itself is written by the server. */
export async function sendForSigning(matterId: string, v: Values): Promise<Result> {
  const off = await whyMyFeatureOff("signing");
  if (off) return fail(off);
  const { db, firmId, firmName, userId } = await getMember();
  const title = (v.title ?? "").trim().slice(0, 160), signer = (v.signer ?? "").trim().slice(0, 120), email = (v.email ?? "").trim().toLowerCase();
  if (!title || !signer) return fail("Enter a title and the name of the signer.");
  if (email && !z.email().safeParse(email).success) return fail("Enter a valid email address.");
  if (v.allowed !== "yes") return fail("Confirm that this kind of document can be signed online.");
  const { data: matter } = await db.from("matters").select("id").eq("id", matterId).eq("firm_id", firmId).maybeSingle();
  if (!matter) return fail("This case was not found.");
  if (await isRateLimited(`signing:${userId}`, 60 * 60, 30)) return fail("Too many requests. Please try again in an hour.");

  const token = createAccessToken();
  let content: { body: string } | { storage_path: string; file_name: string };
  let hash: string;
  if (v.source === "file") {
    const { data: doc } = await db.from("documents").select("storage_path, file_name, mime_type").eq("id", v.document).eq("matter_id", matterId).eq("firm_id", firmId).maybeSingle();
    if (!doc || doc.mime_type !== "application/pdf") return fail("Choose a PDF from this case.");
    // A copy of its own, so later changes to the case file cannot touch what was signed.
    const copy = `${doc.storage_path.replace(/[^/]*$/, "")}signing-${crypto.randomUUID()}.pdf`;
    const bucket = officeAdmin.storage.from(CASE_FILES);
    const { data: file } = await bucket.download(doc.storage_path);
    if (!file) return fail("The file could not be opened. Please try again.");
    const bytes = new Uint8Array(await file.arrayBuffer());
    const { error } = await bucket.upload(copy, bytes, { contentType: "application/pdf" });
    if (error) return officeError("Could not prepare the document", { message: error.message });
    content = { storage_path: copy, file_name: doc.file_name };
    hash = fingerprint(title, bytes);
  } else {
    const body = (v.body ?? "").replace(/\r\n/g, "\n").trim();
    if (body.length < 20 || body.length > 30_000) return fail("Write the text to sign, at least 20 characters.");
    content = { body };
    hash = fingerprint(title, body);
  }

  const { error } = await officeAdmin.from("signature_requests").insert({
    firm_id: firmId, matter_id: matterId, created_by: userId, access_token: token, title, signer_name: signer, signer_email: email || null,
    content_sha256: hash, expires_at: new Date(Date.now() + DAYS * 86_400_000).toISOString(), ...content,
  });
  if (error) {
    if ("storage_path" in content) await officeAdmin.storage.from(CASE_FILES).remove([content.storage_path]);
    return officeError("Could not send the document", error);
  }
  revalidatePath(`/cases/${matterId}`);
  if (email) {
    const sent = await sendEmail({
      to: email, subject: `${firmName} asks you to sign: ${title}`,
      text: `Dear ${signer},\n\n${firmName} sent you a document to read and sign online:\n${getSiteUrl()}/sign/${token}\n\nThe link works for ${DAYS} days. It is private to you, so do not forward it. If you do not know this firm, ignore this email.`,
    });
    if (!sent.success) return fail("The document is ready, but the email was not sent. Copy the link from the case and send it yourself.");
  }
  return { success: true };
}

export async function cancelSigning(id: string): Promise<Result> {
  const { db } = await getMember();
  const { data: request } = await db.from("signature_requests").select("id, matter_id").eq("id", id).maybeSingle();
  if (!request) return fail("This document was not found.");
  const { data, error } = await officeAdmin.from("signature_requests").update({ status: "cancelled", finished_at: new Date().toISOString() }).eq("id", id).eq("status", "sent").select("id");
  if (error) return officeError("Could not cancel the document", error);
  revalidatePath(`/cases/${request.matter_id}`);
  return data?.length ? { success: true } : fail("This document is already finished. Reload the page.");
}
