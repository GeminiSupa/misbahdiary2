import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseAdminClient } from "@/lib/supabase/admin";
import { AuthShell } from "@/components/auth/auth-shell";
import { InviteAcceptanceForm } from "@/components/invite/invite-acceptance-form";
import { Button } from "@/components/ui/button";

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
      <InviteLayout title="Invitation not found">
        <p className="text-sm text-muted-foreground">
          This invitation link is invalid or has already been used.
        </p>
        <Button asChild className="mt-4">
          <Link href="/sign-in">Go to sign in</Link>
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
      <InviteLayout title="Invitation unavailable" firmName={invitation.firm?.name}>
        <p className="text-sm text-muted-foreground">{reason}</p>
        <Button asChild className="mt-4">
          <Link href="/sign-in">Sign in</Link>
        </Button>
      </InviteLayout>
    );
  }

  const roleLabel = ROLE_LABELS[invitation.role] ?? invitation.role;

  return (
    <InviteLayout
      title="Accept your invitation"
      firmName={invitation.firm?.name}
      subtitle={`You were invited to join ${invitation.firm?.name ?? "this firm"} as ${roleLabel}.`}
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
  return (
    <AuthShell wide>
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      {subtitle ?? firmName ? <p className="mt-1.5 text-muted-foreground">{subtitle ?? firmName}</p> : null}
      <div className="mt-5">{children}</div>
    </AuthShell>
  );
}
