import { SignUpForm } from "@/components/auth/sign-up-form";
import { pageMetadata } from "@/lib/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Create Account" });

export default function SignUpPage() {
  return (
    <div className="space-y-6">
      <SignUpForm />
    </div>
  );
}

