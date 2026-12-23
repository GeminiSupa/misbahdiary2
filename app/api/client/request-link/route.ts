import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseAdminClient } from "@/lib/supabase/admin";
import { getClientIp, isRateLimited } from "@/lib/server/rate-limit";
import { verifyTurnstileToken } from "@/lib/server/turnstile";
import {
  getPortalAccountEmail,
  normalizeEmail,
  sendClientPortalMagicLink,
} from "@/lib/server/client-portal-auth";

export const runtime = "nodejs";

const bodySchema = z.object({
  email: z.string().trim().email().max(320),
  turnstileToken: z.string().max(2048).optional(),
});

// Same answer whether or not the email has portal access, so this endpoint
// can't be used to find out who is a client of which firm.
const GENERIC_RESPONSE = {
  success: true,
  message: "If your lawyer has given this email portal access, a login link is on its way.",
};

/** Lets a portal client request a fresh login link without contacting their lawyer. */
export async function POST(request: Request) {
  let values: z.infer<typeof bodySchema>;
  try {
    values = bodySchema.parse(await request.json());
  } catch {
    return NextResponse.json({ message: "Enter a valid email address." }, { status: 400 });
  }

  const email = normalizeEmail(values.email);
  const clientIp = getClientIp(request);

  if (
    (await isRateLimited(`portal-request:ip:${clientIp}`, 15 * 60, 5)) ||
    (await isRateLimited(`portal-request:email:${email}`, 60 * 60, 3))
  ) {
    return NextResponse.json(
      { message: "Too many requests. Please wait a few minutes and try again." },
      { status: 429 },
    );
  }

  const captcha = await verifyTurnstileToken(values.turnstileToken, clientIp);
  if (!captcha.ok) {
    return NextResponse.json({ message: "Please complete the security check and try again." }, { status: 400 });
  }

  try {
    const { data: clients, error } = await supabaseAdminClient
      .from("clients")
      .select("id, auth_user_id")
      .ilike("email", email)
      .eq("portal_enabled", true)
      .not("auth_user_id", "is", null)
      .limit(5);

    if (error) {
      console.error("[client-portal] request-link lookup failed:", error.message);
      return NextResponse.json(GENERIC_RESPONSE);
    }

    for (const client of clients ?? []) {
      // Only send to the login account's own address, and only if it matches.
      const accountEmail = client.auth_user_id ? await getPortalAccountEmail(client.auth_user_id) : null;
      if (accountEmail !== email) continue;

      const result = await sendClientPortalMagicLink({
        normalizedEmail: accountEmail,
        requestOrigin: new URL(request.url).origin,
        scopeKey: client.id,
      });
      if (!result.ok) {
        console.error("[client-portal] request-link send failed:", result.message);
      }
      break;
    }
  } catch (error) {
    console.error("[client-portal] request-link failed:", error instanceof Error ? error.message : error);
  }

  return NextResponse.json(GENERIC_RESPONSE);
}
