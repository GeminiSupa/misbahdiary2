import { getSiteUrl } from "@/lib/seo";
import { sendEmail } from "@/lib/email/service";

export async function sendWelcomeEmail(toEmail: string, recipientName: string) {
  const loginUrl = `${getSiteUrl()}/sign-in`;
  const subject = "Welcome to Lawyer Diary";
  const text = `Welcome to Lawyer Diary

Hi ${recipientName},

Your account and firm are set up. Sign in at ${loginUrl}.

Lawyer Diary is free to use.

If you did not create this account, please contact info@ux4u.online.`;

  return sendEmail({ to: toEmail, subject, text });
}
