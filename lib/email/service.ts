import { getSiteUrl } from "@/lib/seo";
import { formatDate } from "@/lib/time";

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const RESEND_FROM_EMAIL = process.env.RESEND_FROM_EMAIL;

/** Notes and names typed by users go into emails, so they must not be read as HTML. */
function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

type EmailOptions = {
  to: string;
  subject: string;
  text: string;
  html?: string;
};

export async function sendEmail({ to, subject, text, html }: EmailOptions): Promise<{ success: boolean; error?: string }> {
  if (!RESEND_API_KEY || !RESEND_FROM_EMAIL) {
    console.warn("Email service not configured. Missing RESEND_API_KEY or RESEND_FROM_EMAIL.");
    return { success: false, error: "Email service not configured" };
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: RESEND_FROM_EMAIL,
        to,
        subject,
        text,
        html: html || escapeHtml(text).replace(/\n/g, "<br>"),
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error("Failed to send email:", error);
      return { success: false, error: "Failed to send email" };
    }

    return { success: true };
  } catch (error) {
    console.error("Error sending email:", error);
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
  }
}

export async function sendInvitationEmail(
  email: string,
  role: string,
  token: string,
  inviterName?: string,
): Promise<{ success: boolean; error?: string }> {
  const invitationLink = `${getSiteUrl()}/invite/${token}`;
  const expiresAt = formatDate(Date.now() + 7 * 24 * 60 * 60 * 1000);

  const subject = `Invitation to join ${inviterName ? `${inviterName}'s` : "a"} law firm workspace`;
  const text = `You have been invited to join a law firm workspace.

Role: ${role.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
Invited by: ${inviterName || "A team member"}

Click the link below to accept the invitation:
${invitationLink}

This invitation will expire on ${expiresAt}.

If you did not expect this invitation, you can safely ignore this email.`;

  return sendEmail({ to: email, subject, text });
}

export async function sendClientPortalProxyLoginEmail(
  to: string,
  clientLoginUrl: string,
): Promise<{ success: boolean; error?: string }> {
  const subject = "Your client portal login link";
  const text = `You requested access to your client portal.

Open this page in your browser, then click the button to continue (this avoids the login link being used by automated email scanners):

${clientLoginUrl}

This link expires in 15 minutes. If you did not request this, you can ignore this email.`;

  const html = `
  <p>You requested access to your client portal.</p>
  <p><a href="${clientLoginUrl}" style="color:#14305c;font-weight:600;">Open your secure login page</a></p>
  <p style="color:#64748b;font-size:14px;">After the page opens, use the button <strong>Continue to your dashboard</strong> to complete sign-in. This two-step flow keeps your one-time link safe from automated scanners.</p>
  <p style="color:#64748b;font-size:14px;">This link expires in 15 minutes.</p>
`;

  return sendEmail({ to, subject, text, html });
}

export async function sendPasswordChangeNotification(email: string, userName: string, timestamp: string): Promise<void> {
  const subject = "Password Changed - Security Notification";
  const text = `Hello ${userName},

Your password was successfully changed on ${timestamp}.

If you did not make this change, please contact support immediately and change your password.

If you made this change, you can safely ignore this email.`;

  await sendEmail({ to: email, subject, text });
}
