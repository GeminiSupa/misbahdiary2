import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSuperAdmin } from "@/lib/server/access-control";
import { listAllUsers } from "@/app/[locale]/(app)/admin/actions";
import { Users, ArrowLeft, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "@/components/i18n/link";
import { Card, CardContent } from "@/components/ui/card";
import { UserList } from "@/components/admin/user-list";
import { getT } from "#i18n";

export default async function AdminUsersPage() {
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

  const result = await listAllUsers();
  if ("message" in result) {
    return (
      <div className="sap-card">
        <div className="sap-card-body">
          <p className="text-destructive">{t.msg(result.message)}</p>
        </div>
      </div>
    );
  }

  const users = "users" in result ? result.users : [];

  return (
    <div className="flex flex-col gap-6">
      <div className="sap-card-hero">
        <div className="sap-card-body">
          <div className="sap-card-header">
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm shrink-0 sm:h-14 sm:w-14">
                <Users className="h-6 w-6 sm:h-7 sm:w-7" />
              </div>
              <div className="min-w-0">
                <h1 className="text-xl font-semibold text-foreground sm:text-2xl">{t("All Users")}</h1>
                <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                  {t("Message, block or delete accounts.")}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button asChild variant="outline" className="min-h-[48px] min-w-fit">
                <Link href="/admin" className="flex items-center">
                  <ArrowLeft className="h-4 w-4 shrink-0" />
                  {t("Back to Dashboard")}
                </Link>
              </Button>
              <Button asChild className="min-h-[48px] min-w-fit">
                <Link href="/admin/firms" className="flex items-center">
                  <Building2 className="h-4 w-4 shrink-0" />
                  {t("View Firms")}
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {users.length === 0 ? (<Card>
          <CardContent className="py-12 text-center">
            <Users className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">{t("No users yet")}</h3>
            <p className="text-sm text-muted-foreground">{t("No users have signed up on the platform.")}</p>
          </CardContent>
        </Card>) : (<UserList users={users} currentUserId={user.id} />)}
    </div>
  );
}
