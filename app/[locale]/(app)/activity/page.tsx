import { Metadata } from "next";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Activity } from "lucide-react";
import { AppPageHero, AppPageShell } from "@/components/layout/app-page-shell";
import { EmptyState } from "@/components/ui/empty-state";
import { ActivityFilters } from "@/components/activity/activity-filters";
import { formatDate, formatTime } from "@/lib/time";
import { getT } from "#i18n";
import { pageMetadata } from "@/lib/i18n/metadata";

export const generateMetadata = pageMetadata({
  title: "Activity log",
});

type AuditLog = {
  id: string;
  user_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: Record<string, unknown> | null;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
  user?: {
    full_name: string | null;
    email?: string | null;
  } | null;
};

function getActionLabel(action: string): string {
  const text = action.replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** The readable part of an entry: names and numbers, not ids. */
function getDetail(details: AuditLog["details"]): string {
  return Object.values(details ?? {})
    .filter((value) => typeof value === "string" || typeof value === "number")
    .map(String)
    .filter((value) => value && !/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(value))
    .slice(0, 2)
    .join(" · ");
}

export default async function ActivityPage({
  searchParams,
}: {
  searchParams: Promise<{ action?: string; entity_type?: string; search?: string }>;
}) {
  const t = await getT();
  const resolvedSearchParams = await searchParams;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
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

  // Build query
  let query = (supabase as any)
    .from("audit_logs")
    .select(`
      id,
      user_id,
      action,
      entity_type,
      entity_id,
      details,
      ip_address,
      user_agent,
      created_at,
      user:profiles!audit_logs_user_id_fkey(full_name)
    `)
    .eq("firm_id", profile.firm_id)
    .order("created_at", { ascending: false })
    .limit(100);

  // Apply filters
  if (resolvedSearchParams.action) {
    query = query.eq("action", resolvedSearchParams.action);
  }
  if (resolvedSearchParams.entity_type) {
    query = query.eq("entity_type", resolvedSearchParams.entity_type);
  }

  const { data: auditLogs, error } = await query;

  if (error) {
    console.error("Error fetching audit logs:", error);
  }

  // Get unique actions and entity types for filters
  const uniqueActions = Array.from(
    new Set((auditLogs || []).map((log: AuditLog) => log.action))
  ).sort();
  const uniqueEntityTypes = Array.from(
    new Set((auditLogs || []).map((log: AuditLog) => log.entity_type))
  ).sort();

  return (
    <AppPageShell>
      <AppPageHero icon={<Activity />} title={t("Activity log")} />
      <ActivityFilters actions={uniqueActions as string[]} entityTypes={uniqueEntityTypes as string[]} />

      {!auditLogs || auditLogs.length === 0 ? (<EmptyState
          icon={<Activity />}
          title={error ? t("Activity could not be loaded") : t("No activity yet")}
          description={error ? t("Reload the page to try again.") : t("New matters, clients and invoices show up here.")}
        />) : (<ul className="divide-y divide-border rounded-xl border border-border bg-card">
          {auditLogs.map((log: AuditLog) => {
            const detail = getDetail(log.details);
            return (
              <li key={log.id} className="flex flex-col gap-0.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <div className="min-w-0">
                  <p className="font-medium">{t(getActionLabel(log.action))}</p>
                  {detail ? <p className="break-words text-sm text-muted-foreground">{detail}</p> : null}
                </div>
                <p className="shrink-0 text-sm text-muted-foreground sm:text-end">
                  {log.user?.full_name || t("Unknown user")} · {t.date(formatDate(log.created_at))}, {t.date(formatTime(log.created_at))}
                </p>
              </li>
            );
          })}
        </ul>)}
    </AppPageShell>
  );
}
