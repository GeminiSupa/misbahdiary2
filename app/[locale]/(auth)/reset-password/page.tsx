import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { pageMetadata } from "@/lib/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Reset Password" });

export default function ResetPasswordPage() {
  return <ResetPasswordForm />;
}
