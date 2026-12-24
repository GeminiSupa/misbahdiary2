"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { createNotification } from "@/lib/server/notifications";
import { fail, officeError, type Result } from "@/lib/server/office";
import { getClientIp, isRateLimited } from "@/lib/server/rate-limit";
import { getSignatureRequest, isUnchanged, officeAdmin } from "@/lib/server/signing";

/** The private link is the signer's permission; there is no account. */
async function open(token: string) {
  const request = await getSignatureRequest(token);
  if (!request) return { error: "This document was not found." };
  if (request.status !== "sent") return { error: "This document is already finished. Reload the page." };
  if (new Date(request.expires_at) < new Date()) return { error: "This link has expired. Ask the law firm for a new one." };
  const list = await headers();
  const ip = getClientIp(new Request("http://localhost", { headers: list }));
  if (await isRateLimited(`sign:${request.id}`, 60 * 60, 20)) return { error: "Too many requests. Please try again in an hour." };
  return { request, ip, device: (list.get("user-agent") ?? "").slice(0, 300) };
}

const tell = (firmId: string, userId: string | null, matterId: string, title: string) =>
  createNotification({ firmId, userId, title, type: "signature", link: `/cases/${matterId}` }).catch((e) => console.error("[Could not tell the lawyer]", e));

export async function signDocument(token: string, name: string, image: string | null, agreed: boolean): Promise<Result> {
  const { request, error: closed, ip, device } = await open(token);
  if (!request) return fail(closed!);
  const signedName = String(name).trim().slice(0, 120);
  if (signedName.length < 2) return fail("Type your full name.");
  if (agreed !== true) return fail("Tick the box to agree before you sign.");
  if (image !== null && !(typeof image === "string" && image.length <= 200_000 && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(image))) return fail("Draw your signature again.");
  if (!(await isUnchanged(request))) return fail("This document changed after it was sent, so it cannot be signed. Ask the law firm for a new link.");
  const { data, error } = await officeAdmin.from("signature_requests")
    .update({ status: "signed", signed_name: signedName, signature_image: image, signed_ip: ip, signed_device: device, finished_at: new Date().toISOString() })
    .eq("id", request.id).eq("status", "sent").select("id");
  if (error) return officeError("Could not save your signature", error);
  if (!data?.length) return fail("This document is already finished. Reload the page.");
  await tell(request.firm_id, request.created_by, request.matter_id, `${signedName} signed ${request.title}`);
  revalidatePath(`/sign/${token}`);
  return { success: true };
}

export async function declineDocument(token: string, reason: string): Promise<Result> {
  const { request, error: closed, ip, device } = await open(token);
  if (!request) return fail(closed!);
  const { data, error } = await officeAdmin.from("signature_requests")
    .update({ status: "declined", decline_reason: String(reason).trim().slice(0, 500) || null, signed_ip: ip, signed_device: device, finished_at: new Date().toISOString() })
    .eq("id", request.id).eq("status", "sent").select("id");
  if (error) return officeError("Could not save your answer", error);
  if (!data?.length) return fail("This document is already finished. Reload the page.");
  await tell(request.firm_id, request.created_by, request.matter_id, `${request.signer_name} did not sign ${request.title}`);
  revalidatePath(`/sign/${token}`);
  return { success: true };
}
