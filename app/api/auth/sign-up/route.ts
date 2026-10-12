import { NextResponse } from "next/server";
import { z } from "zod";
import { sendSignupConfirmationEmail } from "@/lib/email/signup-confirmation";
import { supabaseAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

const signUpSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(320),
  password: z.string().min(8).max(128),
  fullName: z.string().trim().min(2).max(120),
});

const WINDOW_MS = 15 * 60 * 1000;
const MAX_IP_ATTEMPTS = 5;
const MAX_EMAIL_ATTEMPTS = 3;
const attempts = new Map<string, number[]>();

function isRateLimited(key: string, maximum: number): boolean {
  const now = Date.now();
  const recent = (attempts.get(key) ?? []).filter((timestamp) => now - timestamp < WINDOW_MS);
  if (recent.length >= maximum) {
    attempts.set(key, recent);
    return true;
  }
  recent.push(now);
  attempts.set(key, recent);
  return false;
}

function getClientIp(request: Request): string {
  return (
    request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

function getCallbackUrl(request: Request): string {
  const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const siteUrl = configuredSiteUrl
    ? configuredSiteUrl
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : new URL(request.url).origin;
  const callbackUrl = new URL("/auth/callback", siteUrl);
  callbackUrl.searchParams.set("next", "/onboarding");
  return callbackUrl.toString();
}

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
  if (
    isRateLimited(`ip:${clientIp}`, MAX_IP_ATTEMPTS) ||
    isRateLimited(`email:${values.email}`, MAX_EMAIL_ATTEMPTS)
  ) {
    return NextResponse.json(
      { error: "Too many signup attempts. Please wait 15 minutes and try again." },
      { status: 429 },
    );
  }

  const { data, error: linkError } = await supabaseAdminClient.auth.admin.generateLink({
    type: "signup",
    email: values.email,
    password: values.password,
    options: {
      data: { full_name: values.fullName },
      redirectTo: getCallbackUrl(request),
    },
  });

  if (linkError || !data.properties?.action_link || !data.user?.id) {
    console.error("Unable to generate signup confirmation link:", linkError?.message);
    const alreadyRegistered = linkError?.message.toLowerCase().includes("already");
    return NextResponse.json(
      {
        error: alreadyRegistered
          ? "An account with this email already exists. Please sign in or reset your password."
          : "Unable to create your account. Please try again.",
      },
      { status: alreadyRegistered ? 409 : 500 },
    );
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

  return NextResponse.json({ requiresEmailConfirmation: true });
}
