import { NextResponse } from "next/server";
import { z } from "zod";
import { sendSignupConfirmationEmail } from "@/lib/email/signup-confirmation";
import { supabaseAdminClient } from "@/lib/supabase/admin";
import { getSiteUrl } from "@/lib/seo";
import { getClientIp, isRateLimited } from "@/lib/server/rate-limit";
import { verifyTurnstileToken } from "@/lib/server/turnstile";
import { isDisposableEmail } from "@/lib/validation/disposable-email";
import { findAuthUserByEmail } from "@/lib/server/client-portal-auth";
import { sendAccountExistsEmail } from "@/lib/email/account-exists";
import { randomBytes } from "crypto";

export const runtime = "nodejs";

const signUpSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(320),
  fullName: z.string().trim().min(2).max(120),
  turnstileToken: z.string().max(2048).optional(),
});

function getOrigin(request: Request): string {
  const site = getSiteUrl();
  return site.startsWith("http://localhost") ? new URL(request.url).origin : site;
}

/** Confirmation links land on "create your password", then onboarding. */
function getCallbackUrl(request: Request): string {
  const callbackUrl = new URL("/auth/callback", getOrigin(request));
  callbackUrl.searchParams.set("next", "/set-password");
  return callbackUrl.toString();
}

// Same response whether or not the email is registered, so the form can't be
// used to discover which lawyers have accounts.
const CHECK_INBOX_RESPONSE = { requiresEmailConfirmation: true };

export async function POST(request: Request) {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY ||
    !process.env.RESEND_API_KEY ||
    !process.env.RESEND_FROM_EMAIL
  ) {
    console.error("Signup email delivery is missing required production environment variables.");
    return NextResponse.json(
      { error: "Email verification is temporarily unavailable. Please contact support." },
      { status: 503 },
    );
  }

  let values: z.infer<typeof signUpSchema>;
  try {
    values = signUpSchema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: "Please check your signup details and try again." }, { status: 400 });
  }

  const clientIp = getClientIp(request);
  // Limits are stored in the database so they hold across serverless instances.
  if (
    (await isRateLimited(`signup:ip:${clientIp}`, 15 * 60, 5)) ||
    (await isRateLimited(`signup:ip-daily:${clientIp}`, 24 * 60 * 60, 20)) ||
    (await isRateLimited(`signup:email:${values.email}`, 60 * 60, 3))
  ) {
    return NextResponse.json(
      { error: "Too many signup attempts. Please wait 15 minutes and try again." },
      { status: 429 },
    );
  }

  const captcha = await verifyTurnstileToken(values.turnstileToken, clientIp);
  if (!captcha.ok) {
    return NextResponse.json(
      { error: "Please complete the security check and try again." },
      { status: 400 },
    );
  }

  if (isDisposableEmail(values.email)) {
    return NextResponse.json(
      { error: "Please use a permanent email address, not a temporary inbox." },
      { status: 400 },
    );
  }

  // No password is taken at signup. The account gets a random password nobody
  // knows, and the real one is chosen only after the email is confirmed. This
  // stops "pre-registering" someone else's email with a password you know.
  const { data, error: linkError } = await supabaseAdminClient.auth.admin.generateLink({
    type: "signup",
    email: values.email,
    password: randomBytes(32).toString("base64url"),
    options: {
      data: { full_name: values.fullName, password_set: false },
      redirectTo: getCallbackUrl(request),
    },
  });

  if (linkError || !data.properties?.action_link || !data.user?.id) {
    const alreadyRegistered = linkError?.message.toLowerCase().includes("already");
    if (!alreadyRegistered) {
      console.error("Unable to generate signup confirmation link:", linkError?.message);
      return NextResponse.json({ error: "Unable to create your account. Please try again." }, { status: 500 });
    }
    return handleExistingEmail(request, values.email);
  }

  const delivery = await sendSignupConfirmationEmail(values.email, data.properties.action_link);
  if (!delivery.success) {
    // Avoid leaving the email address stuck in an unconfirmed state when delivery fails.
    const { error: rollbackError } = await supabaseAdminClient.auth.admin.deleteUser(data.user.id);
    if (rollbackError) {
      console.error("Unable to roll back failed signup:", rollbackError.message);
    }
    console.error("Unable to deliver signup confirmation email:", delivery.error);
    return NextResponse.json(
      { error: "We could not send the confirmation email. Please try again shortly." },
      { status: 502 },
    );
  }

  return NextResponse.json(CHECK_INBOX_RESPONSE);
}

/**
 * The email already has an account:
 * - not confirmed yet → send a fresh confirmation (magic) link, ending the
 *   "lost confirmation email" dead end;
 * - confirmed → tell the inbox owner they already have an account.
 * Either way the visitor sees the same "check your inbox" response.
 */
async function handleExistingEmail(request: Request, email: string) {
  try {
    const existing = await findAuthUserByEmail(email);
    if (!existing) {
      return NextResponse.json(CHECK_INBOX_RESPONSE);
    }

    if (!existing.email_confirmed_at) {
      const { data, error } = await supabaseAdminClient.auth.admin.generateLink({
        type: "magiclink",
        email,
        options: { redirectTo: getCallbackUrl(request) },
      });
      if (error || !data.properties?.action_link) {
        console.error("Unable to regenerate confirmation link:", error?.message);
        return NextResponse.json(CHECK_INBOX_RESPONSE);
      }
      const delivery = await sendSignupConfirmationEmail(email, data.properties.action_link);
      if (!delivery.success) console.error("Unable to resend confirmation email:", delivery.error);
      return NextResponse.json(CHECK_INBOX_RESPONSE);
    }

    const delivery = await sendAccountExistsEmail(email, getOrigin(request));
    if (!delivery.success) console.error("Unable to send account-exists email:", delivery.error);
  } catch (error) {
    console.error("Signup existing-email handling failed:", error instanceof Error ? error.message : error);
  }
  return NextResponse.json(CHECK_INBOX_RESPONSE);
}
