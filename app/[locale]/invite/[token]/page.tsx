import Link from "@/components/i18n/link";
import { redirect } from "next/navigation";
import { supabaseAdminClient } from "@/lib/supabase/admin";
import { AuthShell } from "@/components/auth/auth-shell";
import { InviteAcceptanceForm } from "@/components/invite/invite-acceptance-form";
import { Button } from "@/components/ui/button";
import { getT, useT } from "#i18n";

const ROLE_LABELS: Record<string, string> = {
  principal_partner: "Principal / Partner",
  associate: "Associate",
  paralegal: "Paralegal",
  of_counsel: "Of Counsel",
  client: "Client",
  staff: "Staff",
};

type InvitePageProps = {
  params: Promise<{ token: string }>;
};

export default async function InvitePage({ params }: InvitePageProps) {
  const t = await getT();
  const { token } = await params;

  if (!token || token.length < 10) {
    redirect("/");
  }

  const { data: invitation } = await supabaseAdminClient
    .from("firm_invitations")
    .select(
      `
        id,
        email,
        role,
        status,
        expires_at,
        firm:firms ( id, name )
      `,
    )
    .eq("token", token)
    .maybeSingle();

  if (!invitation) {
    return (
      <InviteLayout title={t("Invitation not found")}>
        <p className="text-sm text-muted-foreground">
          {t("This invitation link is invalid or has already been used.")}
        </p>
        <Button asChild className="mt-4">
          <Link href="/sign-in">{t("Go to sign in")}</Link>
        </Button>
      </InviteLayout>
    );
  }

  const expired =
    invitation.expires_at && new Date(invitation.expires_at) < new Date();

  if (invitation.status !== "pending" || expired) {
    const reason =
      expired ? "This invitation has expired." : `This invitation is already ${invitation.status}.`;

    return (
      <InviteLayout title={t("Invitation unavailable")} firmName={invitation.firm?.name}>
        <p className="text-sm text-muted-foreground">{t(reason)}</p>
        <Button asChild className="mt-4">
          <Link href="/sign-in">{t("Sign in")}</Link>
        </Button>
      </InviteLayout>
    );
  }

  const roleLabel = ROLE_LABELS[invitation.role] ?? invitation.role;

  return (
    <InviteLayout
      title={t("Accept your invitation")}
      firmName={invitation.firm?.name}
      subtitle={t("You were invited to join {0} as {1}.", [invitation.firm?.name ?? t("this firm"), t(roleLabel)])}
    >
      <InviteAcceptanceForm token={token} email={invitation.email} roleLabel={roleLabel} />
    </InviteLayout>
  );
}

function InviteLayout({
  title,
  subtitle,
  firmName,
  children,
}: {
  title: string;
  subtitle?: string;
  firmName?: string | null;
  children: React.ReactNode;
}) {
  const t = useT();
  return (
    <AuthShell wide>
      <h1 className="text-2xl font-bold tracking-tight">{t(title)}</h1>
      {subtitle ?? firmName ? <p className="mt-1.5 text-muted-foreground">{t(subtitle) ?? firmName}</p> : null}
      <div className="mt-5">{children}</div>
    </AuthShell>
  );
}
