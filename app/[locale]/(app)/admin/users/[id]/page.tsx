import { notFound } from "next/navigation";
import { User } from "lucide-react";
import { z } from "zod";
import { Facts, LogList, NeedsUpdate, Tiles } from "@/components/admin/parts";
import { UserActions } from "@/components/admin/user-actions";
import Link from "@/components/i18n/link";
import { AppPageHero, AppPageShell } from "@/components/layout/app-page-shell";
import { Card } from "@/components/office/section";
import { StatusPill } from "@/components/ui/status-pill";
import { loadLog, loadUsers } from "@/lib/server/platform";
import { requireSuperAdmin } from "@/lib/server/super-admin";
import { supabaseAdminClient } from "@/lib/supabase/admin";
import { formatDate, formatDateTime } from "@/lib/time";
import { getT } from "#i18n";

export default async function UserPage({ params }: { params: Promise<{ id: string }> }) {
  const adminId = await requireSuperAdmin();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const made = (table: "matters" | "clients" | "invoices") =>
    supabaseAdminClient.from(table).select("id", { count: "exact", head: true }).eq("created_by", id).then((result) => result.count ?? 0);
  const [t, users, log, cases, clients, invoices, { data: listing }] = await Promise.all([
    getT(), loadUsers({ user: id }), loadLog({ user: id }, 20), made("matters"), made("clients"), made("invoices"),
    supabaseAdminClient.from("lawyer_listings").select("status").eq("user_id", id).maybeSingle(),
  ]);
  if (!users) return <NeedsUpdate />;
  const user = users[0];
  if (!user) notFound();
  const name = user.full_name || user.email || t("No name");

  return (
    <AppPageShell>
      <AppPageHero icon={<User />} title={name} />
      <div className="flex flex-wrap items-center gap-2 empty:hidden">
        {user.is_super_admin ? <StatusPill tone="brand">{t("Super admin")}</StatusPill> : null}
        {user.is_firm_owner ? <StatusPill tone="info">{t("Firm owner")}</StatusPill> : null}
        {user.is_portal_client ? <StatusPill>{t("Portal client")}</StatusPill> : null}
        {user.is_blocked ? <StatusPill tone="danger">{t("Blocked")}</StatusPill> : null}
        {user.email_confirmed ? null : <StatusPill tone="warning">{t("Email not confirmed")}</StatusPill>}
      </div>
      <UserActions user={{ id, name, hasFirm: Boolean(user.firm_id), isOwner: user.is_firm_owner, isBlocked: user.is_blocked, isProtected: user.is_super_admin || id === adminId }} />
      <Tiles items={[
        { label: "Cases added", value: cases }, { label: "Clients added", value: clients }, { label: "Invoices added", value: invoices },
        { label: "Last used", value: user.last_seen ? t.date(formatDate(user.last_seen)) : t("Never") },
      ]} />
      <Card title="Details">
        <Facts rows={[
          ["Email", user.email], ["Phone", user.phone],
          ["Firm", user.firm_id ? <Link key="f" href={`/admin/firms/${user.firm_id}`} className="underline underline-offset-4">{user.firm_name}</Link> : t("No firm")],
          ["Role", <span key="r" className="capitalize">{t(user.role?.replaceAll("_", " ")) || t("No role")}</span>],
          ["Signs in with", user.sign_in_with === "google" ? "Google" : t("Email")],
          ["Language", user.language === "ur" ? "اردو" : "English"],
          ["Public listing", listing ? t(listing.status.charAt(0).toUpperCase() + listing.status.slice(1).replaceAll("_", " ")) : t("None")],
          ["Joined", t.date(formatDateTime(user.created_at))],
        ]} />
      </Card>
      <Card title="Recent activity" note="Shows what was done and by whom, without client or case names."><LogList entries={log} /></Card>
    </AppPageShell>
  );
}
