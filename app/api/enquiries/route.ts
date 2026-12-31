import { after, NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { PAKISTAN } from "@/lib/immigration/countries";
import { createAccessToken, emailClient, tellLawyer } from "@/lib/server/enquiries";
import { publicError } from "@/lib/server/public-error";
import { getClientIp, isRateLimited } from "@/lib/server/rate-limit";
import { verifyTurnstileToken } from "@/lib/server/turnstile";
import { supabaseAdminClient } from "@/lib/supabase/admin";
import { enquirySchema, normalizePhone } from "@/lib/validation/enquiry";

// The columns for immigration cases are newer than the generated types.
const admin = supabaseAdminClient as unknown as SupabaseClient;
const fail = (message: string, status: number, fieldErrors?: Record<string, string[] | undefined>) =>
  NextResponse.json({ success: false, message, fieldErrors }, { status });

/** A visitor's first message to a listed lawyer. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) return fail("Please check the highlighted fields.", 400, parsed.error.flatten().fieldErrors);
  const input = parsed.data;
  if (input.website) return fail("The message could not be sent.", 400);

  const ip = getClientIp(request);
  const email = input.email.toLowerCase() || null;
  const phone = input.phone ? normalizePhone(input.phone) : null;
  const tooMany = "Too many messages. Please try again later, or call the lawyer.";
  if (await isRateLimited(`enquiry:ip:${ip}`, 60 * 60, 6)) return fail(tooMany, 429);
  if (await isRateLimited(`enquiry:contact:${email ?? phone}`, 24 * 60 * 60, 8)) return fail(tooMany, 429);

  const captcha = await verifyTurnstileToken(input.turnstileToken, ip);
  if (!captcha.ok) return fail("Please complete the security check and try again.", 400);

  const { data: listing, error: listingError } = await admin
    .from("lawyer_listings")
    // The country is newer than some databases.
    .select("*")
    .eq("slug", input.slug)
    .eq("status", "approved")
    .maybeSingle();
  if (listingError) return fail(publicError("Could not find the lawyer", listingError), 500);
  if (!listing) return fail("This lawyer is no longer listed.", 404);

  const intake = {
    need: input.need || null, case_country: input.caseCountry || null, language: input.language || null, detained: input.detained === "yes",
    key_date: input.keyDate || null, key_date_kind: input.keyDate ? input.keyDateKind || null : null, safe_contact: input.safeContact || null,
  };
  const token = createAccessToken();
  const { data: enquiry, error } = await admin
    .from("listing_enquiries")
    .insert({
      lawyer_id: listing.user_id,
      lawyer_name: listing.full_name,
      client_name: input.name,
      client_email: email,
      client_phone: phone,
      client_location: input.location || null,
      access_token: token,
      ...(listing.country && listing.country !== PAKISTAN.code ? intake : {}),
    })
    .select("id")
    .single();
  if (error) return fail(publicError("Could not send the message", error), 500);

  const { error: messageError } = await supabaseAdminClient
    .from("listing_enquiry_messages")
    .insert({ enquiry_id: enquiry.id, sender: "client", body: input.message });
  if (messageError) {
    await supabaseAdminClient.from("listing_enquiries").delete().eq("id", enquiry.id);
    return fail(publicError("Could not send the message", messageError), 500);
  }

  after(() => tellLawyer(listing.user_id, enquiry.id, input.name).catch((e) => console.error("[Could not tell the lawyer]", e)));
  const emailed = await emailClient(email, "started", listing.full_name, token);
  return NextResponse.json({ success: true, path: `/conversation/${token}`, emailed });
}
