import { Metadata } from "next";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AppPageHero, AppPageShell } from "@/components/layout/app-page-shell";
import { canSetClientPortalCredentials } from "@/lib/server/access-control";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ClientManager } from "@/components/clients/client-manager";
import { UsersRound } from "lucide-react";
import { NewClientSheet } from "@/components/clients/new-client-sheet";
import { getT } from "#i18n";
import { pageMetadata } from "@/lib/i18n/metadata";

export const generateMetadata = pageMetadata({
  title: "Clients",
});

export default async function ClientsPage() {
  const t = await getT();
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/sign-in");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("firm_id")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.firm_id) {
    redirect("/onboarding");
  }

  const canSetPortalPassword = await canSetClientPortalCredentials(user.id, profile.firm_id);

  const { data: clients, error: clientsError } = await supabase
    .from("clients")
    .select(
      "id, type, name, full_name, father_name, representation, representative_details, organization_name, email, phone, address, city, province, country, cnic, notes",
    )
    .eq("firm_id", profile.firm_id)
    .order("full_name", { nullsFirst: false });

  if (clientsError) {
    console.error("Error fetching clients:", clientsError);
  }

  return (
    <AppPageShell>
      <AppPageHero icon={<UsersRound />} title={t("Clients")} actions={<NewClientSheet canSetPortalPassword={canSetPortalPassword} />} />
      {clientsError ? (<Alert variant="destructive">
          <AlertTitle>{t("Clients could not be loaded")}</AlertTitle>
          <AlertDescription>{t("Check your connection and reload the page.")}</AlertDescription>
        </Alert>) : (<ClientManager clients={(clients as any) ?? []} />)}
    </AppPageShell>
  );
}
