import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSuperAdmin } from "@/lib/server/access-control";
import { FirmForm } from "@/components/admin/firm-form";
import { Building2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "@/components/i18n/link";
import { getT } from "#i18n";

export default async function CreateFirmPage() {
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

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="sap-card-hero">
        <div className="sap-card-body">
          <div className="sap-card-header">
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm shrink-0 sm:h-14 sm:w-14">
                <Building2 className="h-6 w-6 sm:h-7 sm:w-7" />
              </div>
              <div className="min-w-0">
                <h1 className="text-xl font-semibold text-foreground sm:text-2xl">{t("Create New Firm")}</h1>
                <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                  {t("Create a new firm and set up the firm owner account.")}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:gap-2">
              <Button asChild variant="outline">
                <Link href="/admin">
                  <ArrowLeft className="h-4 w-4" />
                  {t("Back to Dashboard")}
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="sap-card">
        <div className="sap-card-body">
          <FirmForm />
        </div>
      </div>
    </div>
  );
}
