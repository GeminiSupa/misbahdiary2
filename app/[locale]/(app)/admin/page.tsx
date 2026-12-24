import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSuperAdmin } from "@/lib/server/access-control";
import { Building2, IdCard, Megaphone, Users, Briefcase, FileText, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "@/components/i18n/link";
import { AppPageHero } from "@/components/layout/app-page-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getT } from "#i18n";

export default async function AdminPage() {
  const t = await getT();
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/sign-in");
  }

  const isAdmin = await isSuperAdmin(user.id);
  if (!isAdmin) {
    redirect("/dashboard");
  }

  // Use admin client to bypass RLS - super admins need accurate platform stats
  const { supabaseAdminClient } = await import("@/lib/supabase/admin");
  const [firmsCount, usersCount, mattersCount, clientsCount, waitingListings] = await Promise.all([
    supabaseAdminClient.from("firms").select("id", { count: "exact", head: true }),
    supabaseAdminClient.from("profiles").select("id", { count: "exact", head: true }),
    supabaseAdminClient.from("matters").select("id", { count: "exact", head: true }),
    supabaseAdminClient.from("clients").select("id", { count: "exact", head: true }),
    supabaseAdminClient.from("lawyer_listings").select("id", { count: "exact", head: true }).or("status.eq.pending,and(status.eq.approved,card_path.not.is.null)"),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <AppPageHero
        icon={<Building2 />}
        title={t("Super admin")}
        actions={
          <Button asChild>
            <Link href="/admin/firms/create">
              <Building2 className="h-4 w-4" />
              {t("Create firm")}
            </Link>
          </Button>
        }
      />

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("Total Firms")}</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{firmsCount.count ?? 0}</div>
            <p className="text-xs text-muted-foreground">{t("Active firms on platform")}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("Total Users")}</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{usersCount.count ?? 0}</div>
            <p className="text-xs text-muted-foreground">{t("All platform users")}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("Total Matters")}</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mattersCount.count ?? 0}</div>
            <p className="text-xs text-muted-foreground">{t("All cases across firms")}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("Total Clients")}</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{clientsCount.count ?? 0}</div>
            <p className="text-xs text-muted-foreground">{t("All clients across firms")}</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t("All Users")}</CardTitle>
            <CardDescription>{t("View all users, roles, and firm ownership")}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" className="w-full">
              <Link href="/admin/users" className="flex items-center justify-center">
                <Users className="h-4 w-4 shrink-0" />
                {t("View All Users")}
                <ArrowRight className="ms-2 h-4 w-4 shrink-0" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("Firm Management")}</CardTitle>
            <CardDescription>{t("View and manage all firms on the platform")}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" className="w-full">
              <Link href="/admin/firms" className="flex items-center justify-center">
                {t("View All Firms")}
                <ArrowRight className="ms-2 h-4 w-4 shrink-0" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("Send a Notice")}</CardTitle>
            <CardDescription>{t("Message one person, one firm or everyone")}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" className="w-full">
              <Link href="/admin/notices" className="flex items-center justify-center">
                <Megaphone className="h-4 w-4 shrink-0" />
                {t("Write a Notice")}
                <ArrowRight className="ms-2 h-4 w-4 shrink-0" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("Lawyer Listings")}</CardTitle>
            <CardDescription>{t("{0} waiting to be checked", [waitingListings.count ?? 0])}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" className="w-full">
              <Link href="/admin/lawyers" className="flex items-center justify-center">
                <IdCard className="h-4 w-4 shrink-0" />
                {t("Check Listings")}
                <ArrowRight className="ms-2 h-4 w-4 shrink-0" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
