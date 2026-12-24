import "server-only";
import { randomBytes } from "node:crypto";
import { sendEmail } from "@/lib/email/service";
import { createNotification } from "@/lib/server/notifications";
import { getSiteUrl } from "@/lib/seo";
import { supabaseAdminClient } from "@/lib/supabase/admin";

export type EnquiryMessage = { id: string; sender: "client" | "lawyer"; body: string; created_at: string };

export const createAccessToken = () => randomBytes(32).toString("base64url");
const conversationUrl = (token: string) => `${getSiteUrl()}/conversation/${token}`;

/** A client's conversation, found by the secret in their link. */
export async function getEnquiryByToken(token: string) {
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return null;
  const { data, error } = await supabaseAdminClient
    .from("listing_enquiries")
    .select("id, lawyer_id, lawyer_name, client_name")
    .eq("access_token", token)
    .maybeSingle();
  if (error) throw new Error(`Could not load conversation: ${error.message}`);
  return data;
}

export async function getMessages(enquiryId: string): Promise<EnquiryMessage[]> {
  const { data, error } = await supabaseAdminClient
    .from("listing_enquiry_messages")
    .select("id, sender, body, created_at")
    .eq("enquiry_id", enquiryId)
    .order("created_at", { ascending: true })
    .limit(500);
  if (error) throw new Error(`Could not load messages: ${error.message}`);
  return data as EnquiryMessage[];
}

/** Bell and email for the lawyer. The message itself stays out of both, because it may be private. */
export async function tellLawyer(lawyerId: string, enquiryId: string, clientName: string) {
  const link = `/enquiries/${enquiryId}`;
  const [{ data: profile }, { data: account }] = await Promise.all([
    supabaseAdminClient.from("profiles").select("firm_id").eq("id", lawyerId).maybeSingle(),
    supabaseAdminClient.auth.admin.getUserById(lawyerId),
  ]);
  if (profile?.firm_id) {
    await createNotification({ firmId: profile.firm_id, userId: lawyerId, title: `New message from ${clientName}`, type: "enquiry", link });
  }
  if (account?.user?.email) {
    await sendEmail({
      to: account.user.email,
      subject: "New message from a client on Lawyer Diary",
      text: `Someone sent you a message from your public listing.\n\nRead and answer it here:\n${getSiteUrl()}${link}`,
    });
  }
}

/** Emails the client their private link. Returns false when there is no address or the email was not accepted. */
export async function emailClient(email: string | null, kind: "started" | "reply", lawyerName: string, token: string) {
  if (!email) return false;
  const result = await sendEmail({
    to: email,
    subject: kind === "started" ? `Your message to ${lawyerName}` : `${lawyerName} replied to you`,
    text: `${
      kind === "started" ? `Your message was sent to ${lawyerName} through Lawyer Diary.` : `${lawyerName} answered your message on Lawyer Diary.`
    }\n\nOpen the conversation:\n${conversationUrl(token)}\n\nThis link is private. Anyone who has it can read the conversation, so do not forward this email.\n\nIf you did not send a message, you can ignore this email or open the link and delete the conversation.`,
  });
  return result.success;
}

/** Emails every open conversation link to the address that started them. */
export async function emailMyLinks(email: string) {
  const { data, error } = await supabaseAdminClient
    .from("listing_enquiries")
    .select("lawyer_name, access_token")
    .eq("client_email", email)
    .order("last_message_at", { ascending: false })
    .limit(20);
  if (error) throw new Error(error.message);
  if (data.length === 0) return;
  await sendEmail({
    to: email,
    subject: "Your conversations on Lawyer Diary",
    text: `Here are your conversations with lawyers:\n\n${data
      .map((row) => `${row.lawyer_name}\n${conversationUrl(row.access_token)}`)
      .join("\n\n")}\n\nThese links are private. Do not forward this email.`,
  });
}
