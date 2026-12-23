/**
 * Fixed messages for the `?error=` code on auth pages. Never render the raw
 * query value: anyone could craft a link that shows their own text (for
 * example a fake "account suspended, call this number" notice) on our domain.
 */
const AUTH_ERROR_MESSAGES: Record<string, string> = {
  "link-expired": "That link has expired or was already used. Please request a new one.",
  "oauth-failed": "Google sign-in didn't complete. Please try again.",
  "sign-in-incomplete":
    "Sign-in didn't complete. Please try again. If you used an email link, open it in the same browser where you asked for it.",
  "session-expired": "Your session has expired. Please sign in again.",
};

const GENERIC_AUTH_ERROR = "Sign-in didn't complete. Please try again.";

export function authErrorMessage(code: string | null | undefined): string | null {
  if (!code) return null;
  return AUTH_ERROR_MESSAGES[code] ?? GENERIC_AUTH_ERROR;
}
