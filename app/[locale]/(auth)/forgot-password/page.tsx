import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { pageMetadata } from "@/lib/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Forgot Password" });

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
