import { UserX } from "lucide-react";
import { SignOutButton } from "@/components/auth/sign-out-button";
import Link from "@/components/i18n/link";
import { Button } from "@/components/ui/button";
import { useT } from "#i18n";

/** For an account a firm once added with the role "client". Clients use the portal, never the lawyer pages. */
export function NotTeamScreen() {
  const t = useT();
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <UserX className="h-8 w-8 text-muted-foreground" aria-hidden />
      <h1 className="text-xl font-bold sm:text-2xl">{t("These pages are for the law firm's team")}</h1>
      <p className="text-muted-foreground">{t("Your account is a client account. Ask your lawyer to open the client portal for you, or to change your role if you work at the firm.")}</p>
      <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
        <Button asChild><Link href="/client-login">{t("Open the client portal")}</Link></Button>
        <SignOutButton variant="outline" />
      </div>
    </main>
  );
}
