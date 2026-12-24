"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { emailClient } from "@/lib/server/enquiries";
import { publicError } from "@/lib/server/public-error";
import { isRateLimited } from "@/lib/server/rate-limit";
import { supabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { messageSchema } from "@/lib/validation/enquiry";

type Result = { success: boolean; message?: string };

/** Loads an enquiry only if it belongs to the signed-in lawyer. */
async function getOwnEnquiry(id: string) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !z.uuid().safeParse(id).success) return null;
  const { data } = await supabaseAdminClient
    .from("listing_enquiries")
    .select("id, lawyer_name, client_email, access_token")
    .eq("id", id)
    .eq("lawyer_id", user.id)
    .maybeSingle();
  return data;
}

export async function replyAsLawyer(id: string, text: string): Promise<Result> {
  const enquiry = await getOwnEnquiry(id);
  if (!enquiry) return { success: false, message: "This conversation was deleted." };
  const body = messageSchema.safeParse(text);
  if (!body.success) return { success: false, message: body.error.issues[0].message };
  if (await isRateLimited(`enquiry-reply:${id}:lawyer`, 60 * 60, 30)) {
    return { success: false, message: "Too many messages. Please try again later." };
  }

  const now = new Date().toISOString();
  const { error } = await supabaseAdminClient
    .from("listing_enquiry_messages")
    .insert({ enquiry_id: id, sender: "lawyer", body: body.data });
  if (error) return { success: false, message: publicError("Could not send the reply", error) };
  await supabaseAdminClient.from("listing_enquiries").update({ last_message_at: now, lawyer_read_at: now }).eq("id", id);

  after(() => emailClient(enquiry.client_email, "reply", enquiry.lawyer_name, enquiry.access_token));
  revalidatePath(`/enquiries/${id}`);
  return { success: true };
}

export async function deleteEnquiry(id: string): Promise<Result> {
  if (!(await getOwnEnquiry(id))) return { success: false, message: "This conversation was already deleted." };
  const { error } = await supabaseAdminClient.from("listing_enquiries").delete().eq("id", id);
  if (error) return { success: false, message: publicError("Could not delete the conversation", error) };
  revalidatePath("/enquiries");
  return { success: true };
}
