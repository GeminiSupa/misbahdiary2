import type { ReactNode } from "react";
import { Lock } from "lucide-react";
import Link from "@/components/i18n/link";
import { AppPageShell } from "@/components/layout/app-page-shell";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import type { Feature } from "@/lib/constants/plans";
import { whyMyFeatureOff } from "@/lib/server/firm-access";
import { getT } from "#i18n";

/** Shows the page only when the firm's plan includes it. */
export async function FeatureGate({ feature, children }: { feature: Feature; children: ReactNode }) {
  const reason = await whyMyFeatureOff(feature);
  if (!reason) return <>{children}</>;
  const t = await getT();
  return (
    <AppPageShell>
      <EmptyState
        icon={<Lock />}
        title="This page is not open to your firm"
        description={reason}
        action={<Button asChild><Link href="/contact">{t("Contact us")}</Link></Button>}
      />
    </AppPageShell>
  );
}
