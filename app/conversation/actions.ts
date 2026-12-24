"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { after } from "next/server";
import { z } from "zod";
import { emailMyLinks, getEnquiryByToken, tellLawyer } from "@/lib/server/enquiries";
import { publicError } from "@/lib/server/public-error";
import { getClientIp, isRateLimited } from "@/lib/server/rate-limit";
import { verifyTurnstileToken } from "@/lib/server/turnstile";
import { supabaseAdminClient } from "@/lib/supabase/admin";
import { messageSchema } from "@/lib/validation/enquiry";

type Result = { success: boolean; message?: string };
const GONE: Result = { success: false, message: "This conversation was deleted." };

/** The secret link is the client's permission; there is no account. */
export async function replyAsClient(token: string, text: string): Promise<Result> {
  const enquiry = await getEnquiryByToken(String(token));
  if (!enquiry) return GONE;
  const body = messageSchema.safeParse(text);
  if (!body.success) return { success: false, message: body.error.issues[0].message };
  if (await isRateLimited(`enquiry-reply:${enquiry.id}:client`, 60 * 60, 20)) {
    return { success: false, message: "Too many messages. Please try again later." };
  }

  const { error } = await supabaseAdminClient
    .from("listing_enquiry_messages")
    .insert({ enquiry_id: enquiry.id, sender: "client", body: body.data });
  if (error) return { success: false, message: publicError("Could not send the message", error) };
  await supabaseAdminClient.from("listing_enquiries").update({ last_message_at: new Date().toISOString() }).eq("id", enquiry.id);

  after(() => tellLawyer(enquiry.lawyer_id, enquiry.id, enquiry.client_name).catch((e) => console.error("[Could not tell the lawyer]", e)));
  revalidatePath(`/conversation/${token}`);
  return { success: true };
}

export async function deleteAsClient(token: string): Promise<Result> {
  const enquiry = await getEnquiryByToken(String(token));
  if (!enquiry) return GONE;
  const { error } = await supabaseAdminClient.from("listing_enquiries").delete().eq("id", enquiry.id);
  if (error) return { success: false, message: publicError("Could not delete the conversation", error) };
  return { success: true };
}

/** Same answer whether or not the address is known, so nobody can test who wrote to a lawyer. */
export async function sendMyLinks(emailInput: string, turnstileToken: string | null): Promise<Result> {
  const email = z.email().max(254).safeParse(String(emailInput).trim().toLowerCase());
  if (!email.success) return { success: false, message: "Enter a valid email address." };
  const ip = getClientIp(new Request("http://localhost", { headers: await headers() }));
  if ((await isRateLimited(`enquiry-links:ip:${ip}`, 60 * 60, 5)) || (await isRateLimited(`enquiry-links:${email.data}`, 60 * 60, 2))) {
    return { success: false, message: "Too many requests. Please try again in an hour." };
  }
  if (!(await verifyTurnstileToken(turnstileToken, ip)).ok) {
    return { success: false, message: "Please complete the security check and try again." };
  }
  after(() => emailMyLinks(email.data).catch((e) => console.error("[Could not email conversation links]", e)));
  return { success: true };
}
