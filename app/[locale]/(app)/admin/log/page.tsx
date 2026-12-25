import { ScrollText } from "lucide-react";
import { LogList } from "@/components/admin/parts";
import { AppPageHero, AppPageSection, AppPageShell } from "@/components/layout/app-page-shell";
import { loadLog } from "@/lib/server/platform";
import { requireSuperAdmin } from "@/lib/server/super-admin";

export default async function AdminLogPage() {
  await requireSuperAdmin();
  const entries = await loadLog({}, 200);
  return (
    <AppPageShell>
      <AppPageHero icon={<ScrollText />} title="Log" description="The last 200 things super admins did." />
      <AppPageSection><LogList entries={entries} withDetails /></AppPageSection>
    </AppPageShell>
  );
}
