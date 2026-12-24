import { useT } from "#i18n";
export const dynamic = "force-static";

export default function ConfirmEmailPage() {
  const t = useT();
  return (
    <div className="space-y-4 text-center">
      <h1 className="text-2xl font-semibold text-foreground">
        {t("Verify your email")}
      </h1>
      <p className="text-sm text-muted-foreground">
        {t("We sent a confirmation link to your inbox. Open it to activate your Lawyer Diary account. If the email hasn’t arrived after a minute, check your spam folder or resend from the sign-in screen.")}
      </p>
    </div>
  );
}


