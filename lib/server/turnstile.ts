/**
 * Cloudflare Turnstile (CAPTCHA) verification.
 *
 * Enabled when TURNSTILE_SECRET_KEY is set (and NEXT_PUBLIC_TURNSTILE_SITE_KEY
 * for the widget). Without the secret, verification is skipped so local
 * development keeps working; a warning is logged once in production.
 */

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
let warnedMissingSecret = false;

export function isTurnstileEnabled(): boolean {
  return Boolean(process.env.TURNSTILE_SECRET_KEY?.trim());
}

export async function verifyTurnstileToken(
  token: unknown,
  remoteIp?: string,
): Promise<{ ok: boolean; skipped?: boolean }> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    if (process.env.NODE_ENV === "production" && !warnedMissingSecret) {
      warnedMissingSecret = true;
      console.warn("TURNSTILE_SECRET_KEY is not set: signup and contact forms have no CAPTCHA protection.");
    }
    return { ok: true, skipped: true };
  }

  if (typeof token !== "string" || token.length === 0 || token.length > 2048) {
    return { ok: false };
  }

  try {
    const body = new URLSearchParams({ secret, response: token });
    if (remoteIp && remoteIp !== "unknown") body.set("remoteip", remoteIp);

    const response = await fetch(VERIFY_URL, {
      method: "POST",
      body,
      signal: AbortSignal.timeout(8000),
    });
    const result = (await response.json()) as { success?: boolean };
    return { ok: result.success === true };
  } catch (error) {
    console.error("Turnstile verification failed:", error instanceof Error ? error.message : error);
    return { ok: false };
  }
}
