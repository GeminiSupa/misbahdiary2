import { sendEmail } from "@/lib/email/service";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export async function sendSignupConfirmationEmail(
  toEmail: string,
  confirmationUrl: string,
): Promise<{ success: boolean; error?: string }> {
  const safeUrl = escapeHtml(confirmationUrl);
  const subject = "Confirm your Lawyer Diary account";
  const text = `Welcome to Lawyer Diary.

Confirm your email address to finish creating your account:
${confirmationUrl}

This link expires after 24 hours. If you did not create this account, you can safely ignore this email.`;
  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.6;color:#0f172a;max-width:560px;margin:0 auto;">
      <h1 style="font-size:24px;margin:0 0 16px;">Confirm your email</h1>
      <p>Welcome to Lawyer Diary. Confirm your email address to finish creating your account.</p>
      <p style="margin:28px 0;">
        <a href="${safeUrl}" style="display:inline-block;background:#2563eb;color:#fff;text-decoration:none;font-weight:600;padding:12px 20px;border-radius:8px;">
          Confirm email address
        </a>
      </p>
      <p style="font-size:14px;color:#475569;">This link expires after 24 hours. If you did not create this account, you can safely ignore this email.</p>
    </div>`;

  return sendEmail({ to: toEmail, subject, text, html });
}
