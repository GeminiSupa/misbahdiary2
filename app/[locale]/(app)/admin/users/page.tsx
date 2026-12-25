import { Users } from "lucide-react";
import { NeedsUpdate } from "@/components/admin/parts";
import { UserList } from "@/components/admin/user-list";
import { AppPageHero, AppPageShell } from "@/components/layout/app-page-shell";
import { isRecent, loadUsers } from "@/lib/server/platform";
import { requireSuperAdmin } from "@/lib/server/super-admin";

export default async function AdminUsersPage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const adminId = await requireSuperAdmin();
  const [users, { show = "all" }] = await Promise.all([loadUsers(), searchParams]);

  return (
    <AppPageShell>
      <AppPageHero icon={<Users />} title="All Users" />
      {!users ? <NeedsUpdate /> : (
        <UserList
          key={show} initialShow={show} currentUserId={adminId}
          users={users.map((user) => ({
            id: user.id, full_name: user.full_name, email: user.email, role: user.role, firm_id: user.firm_id, firm_name: user.firm_name,
            is_firm_owner: user.is_firm_owner, is_super_admin: user.is_super_admin, is_blocked: user.is_blocked, is_portal_client: user.is_portal_client,
            email_confirmed: user.email_confirmed, last_seen: user.last_seen, created_at: user.created_at,
            quiet: !isRecent(user.last_seen) && !isRecent(user.created_at),
          }))}
        />
      )}
    </AppPageShell>
  );
}
