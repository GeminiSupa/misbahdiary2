import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { OnboardingForm } from "@/components/onboarding/onboarding-form";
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
    redirect("/admin");
  }

  if (profile?.firm_id) {
    redirect("/dashboard");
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
