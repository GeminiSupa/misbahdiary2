import { Lock } from "lucide-react";
import { SignOutButton } from "@/components/auth/sign-out-button";
import Link from "@/components/i18n/link";
import { Button } from "@/components/ui/button";
import { useT } from "#i18n";

/** All a team sees while a super admin has paused their firm. Nothing is deleted. */
export function PausedScreen({ firmName }: { firmName: string }) {
  const t = useT();
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <Lock className="h-8 w-8 text-muted-foreground" aria-hidden />
      <h1 className="text-xl font-bold sm:text-2xl">{t("{0} is paused", [firmName])}</h1>
      <p className="text-muted-foreground">{t("Your cases, clients and files are safe. Contact us to open the account again.")}</p>
      <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
        <Button asChild><Link href="/contact">{t("Contact us")}</Link></Button>
        <SignOutButton variant="outline" />
      </div>
    </main>
  );
}
