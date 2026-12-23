import { sendEmail } from "@/lib/email/service";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * Sent when someone tries to sign up with an email that already has a
 * confirmed account. The signup page shows the same message either way, so it
 * never reveals whether an email is registered; only the inbox owner learns it.
 */
export async function sendAccountExistsEmail(
  toEmail: string,
  siteUrl: string,
): Promise<{ success: boolean; error?: string }> {
  const signInUrl = new URL("/sign-in", siteUrl).toString();
  const resetUrl = new URL("/forgot-password", siteUrl).toString();
  const subject = "You already have a Lawyer Diary account";
  const text = `Someone (hopefully you) tried to create a Lawyer Diary account with this email address, but you already have one.

Sign in: ${signInUrl}
Forgot your password? Reset it: ${resetUrl}

If this wasn't you, you can ignore this email. Your account has not been changed.`;
  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.6;color:#0f172a;max-width:560px;margin:0 auto;">
      <h1 style="font-size:22px;margin:0 0 16px;">You already have an account</h1>
      <p>Someone (hopefully you) tried to create a Lawyer Diary account with this email address, but you already have one.</p>
      <p style="margin:24px 0;">
        <a href="${escapeHtml(signInUrl)}" style="display:inline-block;background:#2563eb;color:#fff;text-decoration:none;font-weight:600;padding:12px 20px;border-radius:8px;">Sign in</a>
      </p>
      <p>Forgot your password? <a href="${escapeHtml(resetUrl)}">Reset it here</a>.</p>
      <p style="font-size:14px;color:#475569;">If this wasn't you, you can ignore this email. Your account has not been changed.</p>
    </div>`;

  return sendEmail({ to: toEmail, subject, text, html });
}
