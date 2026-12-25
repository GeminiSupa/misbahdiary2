import { AdminTabs } from "@/components/admin/admin-tabs";
import { requireSuperAdmin } from "@/lib/server/super-admin";

/** Pages check again themselves: a layout does not run on every navigation. */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireSuperAdmin();
  return (
    <div className="space-y-4 lg:space-y-5">
      <AdminTabs />
      {children}
    </div>
  );
}
