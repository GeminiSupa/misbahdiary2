import Link from "@/components/i18n/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Megaphone } from "lucide-react";
import { z } from "zod";
import { NoticeForm } from "@/components/admin/notice-form";
import { AppPageHero, AppPageShell } from "@/components/layout/app-page-shell";
import { Button } from "@/components/ui/button";
import { supabaseAdminClient } from "@/lib/supabase/admin";
import { getSuperAdminId } from "@/lib/server/super-admin";
import { getT } from "#i18n";

export default async function NoticesPage({ searchParams }: { searchParams: Promise<{ firm?: string; user?: string }> }) {
  const t = await getT();
  if (!(await getSuperAdminId())) redirect("/dashboard");
  const params = await searchParams;

  const [{ data: firms }, { data: person }] = await Promise.all([
    supabaseAdminClient.from("firms").select("id, name").order("name"),
    z.uuid().safeParse(params.user).success
      ? supabaseAdminClient.from("profiles").select("id, full_name").eq("id", params.user!).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  return (
    <AppPageShell>
      <AppPageHero
        icon={<Megaphone />}
        title={t("Send a notice")}
        description={t("It appears under the bell when they open Lawyer Diary. It is not sent by email.")}
        actions={
          <Button asChild variant="outline">
            <Link href="/admin">
              <ArrowLeft className="h-4 w-4" />{" "}{t("Super admin")}
            </Link>
          </Button>
        }
      />
      <NoticeForm
        key={`${params.user}-${params.firm}`}
        firms={firms ?? []}
        person={person ? { id: person.id, name: person.full_name || "Unnamed person" } : null}
        initialFirmId={firms?.some((firm) => firm.id === params.firm) ? params.firm! : null}
      />
    </AppPageShell>
  );
}
