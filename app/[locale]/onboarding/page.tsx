import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { NotTeamScreen } from "@/components/layout/not-team-screen";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { OnboardingForm } from "@/components/onboarding/onboarding-form";
import { getT } from "#i18n";
import { isAndroidApp } from "@/lib/app-mode";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getLinkedPortalClientId } from "@/lib/supabase/portal-link";

export default async function OnboardingPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/sign-in");
  }

  // New email signups choose their password only after confirming the email.
  if ((user.user_metadata as { password_set?: boolean } | undefined)?.password_set === false) {
    redirect("/set-password");
  }

  const portalOnlyClient = await getLinkedPortalClientId(supabase);

  if (portalOnlyClient) {
    redirect("/client/dashboard");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("firm_id, full_name, role, phone, is_super_admin")
    .eq("id", user.id)
    .maybeSingle();

  const isSuperAdmin = (profile as { is_super_admin?: boolean } | null)?.is_super_admin === true;

  if (isSuperAdmin) {
    // The app has no super admin pages (see proxy.ts), so an account without a
    // firm has nothing to open there.
    if (!profile?.firm_id && isAndroidApp((await headers()).get("user-agent"))) {
      const t = await getT();
      return (
        <AuthShell>
          <p className="mb-4">{t("This account has no law firm. Use the website in your browser to manage Lawyer Diary.")}</p>
          <SignOutButton variant="outline" />
        </AuthShell>
      );
    }
    redirect("/admin");
  }

  if (profile?.firm_id) {
    redirect("/dashboard");
  }

  // A client whose portal was switched off is still a client.
  if (user.app_metadata.portal_firm_id) {
    return <NotTeamScreen />;
  }

  return (
    <AuthShell wide>
      <OnboardingForm
        defaultValues={{
          contactEmail: user.email ?? "",
          fullName: profile?.full_name ?? "",
          contactPhone: profile?.phone ?? "",
        }}
      />
    </AuthShell>
  );
}
