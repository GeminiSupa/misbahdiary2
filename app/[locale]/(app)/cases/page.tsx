import { Metadata } from "next";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { MattersView } from "@/components/cases/matters-view";
import { Briefcase } from "lucide-react";
import { NewMatterSheet } from "@/components/cases/new-matter-sheet";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AppPageHero, AppPageShell } from "@/components/layout/app-page-shell";
import { canUserSeeAllCases } from "@/lib/server/access-control";
import { getT } from "#i18n";
import { pageMetadata } from "@/lib/i18n/metadata";

export const generateMetadata = pageMetadata({
  title: "Matters",
});

export default async function CasesPage() {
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
    .select("firm_id, role")
    .eq("id", user.id)
    .maybeSingle();

  const firmId = profile?.firm_id ?? null;

  if (!firmId) {
    redirect("/onboarding");
  }

  // Check if user can see all cases (firm owner or principal partner)
  const canSeeAll = await canUserSeeAllCases(user.id, firmId);

  // Get matters based on user's role and assignments
  let mattersQuery = supabase
    .from("matters")
    .select(
      `
        id,
        serial_number,
        matter_status,
        matter_type,
        case_number,
        case_type,
        case_type_other,
        case_file_date,
        court_name,
        district,
        assigned_attorneys,
        created_by,
        client:clients ( id, full_name )
      `,
    )
    .eq("firm_id", firmId);

  // If user cannot see all cases, filter by role-based access
  if (!canSeeAll) {
    const userRole = profile?.role;
    
    try {
      if (userRole === "associate" || userRole === "of_counsel") {
        // Associates and of_counsel can see matters they created OR are assigned to
        mattersQuery = mattersQuery.or(`created_by.eq.${user.id},assigned_attorneys.cs.{${user.id}}`);
      } else if (userRole === "paralegal" || userRole === "staff") {
        // Paralegals and staff can only see assigned matters
        mattersQuery = mattersQuery.contains("assigned_attorneys", [user.id]);
      } else {
        // For other roles, return empty (RLS will handle this)
        mattersQuery = mattersQuery.eq("id", "00000000-0000-0000-0000-000000000000"); // Impossible ID
      }
    } catch (queryError) {
      console.error("Error building matters query:", queryError);
      // Fallback: return empty array
      mattersQuery = mattersQuery.eq("id", "00000000-0000-0000-0000-000000000000");
    }
  }

  const { data: matters, error: mattersError } = await mattersQuery.order("created_at", { ascending: false });
  
  if (mattersError) {
    console.error("Error fetching matters:", {
      message: mattersError.message,
      details: mattersError.details,
      hint: mattersError.hint,
      code: mattersError.code,
    });
    // Return empty array on error to prevent page crash
  }

  const { data: clients } = await supabase
    .from("clients")
    .select("id, full_name, name")
    .eq("firm_id", firmId)
    .order("full_name");

  // Fetch ALL team members for case assignment (excluding clients)
  // Note: email is not in profiles table, it's in auth.users
  const { data: allTeamMembers } = await supabase
    .from("profiles")
    .select("id, full_name, role")
    .eq("firm_id", firmId)
    .neq("role", "client") // Exclude clients from assignment
    .order("full_name");

  const matterItems =
    matters?.map((matter) => ({
      id: matter.id,
      serialNumber: matter.serial_number,
      caseNumber: matter.case_number,
      status: matter.matter_status,
      matterType: matter.matter_type,
      caseType: matter.case_type === "other" && matter.case_type_other ? matter.case_type_other : matter.case_type,
      filingDate: matter.case_file_date,
      courtName: matter.court_name,
      district: matter.district,
      clientName: matter.client?.full_name ?? null,
    })) ?? [];

  // Include all team members for assignment (not just staff and senior profiles)
  // Type assertion needed due to TypeScript type inference issues
  const teamMembersData = (allTeamMembers as Array<{ id: string; full_name?: string | null }> | null) ?? [];
  const staffOptions =
    teamMembersData.map((member) => ({
      id: member.id,
      name: member.full_name ?? "Unnamed",
    }));

  return (
    <AppPageShell>
      <AppPageHero
        icon={<Briefcase />}
        title={t("Matters")}
        actions={
          <NewMatterSheet
            clients={
              (clients as Array<{ id: string; full_name: string | null; name: string | null }> | null)?.map((client) => ({
                id: client.id,
                name: client.full_name ?? client.name ?? "Unnamed client",
              })) ?? []
            }
            staff={staffOptions}
          />
        }
      />
      {mattersError ? (<Alert variant="destructive">
          <AlertTitle>{t("Matters could not be loaded")}</AlertTitle>
          <AlertDescription>{t("Reload the page to try again. Your records are safe.")}</AlertDescription>
        </Alert>) : (<MattersView cases={matterItems} />)}
    </AppPageShell>
  );
}
