"use client";

import { useState, useTransition } from "react";
import Link from "@/components/i18n/link";
import { useRouter } from "next/navigation";
import { deleteUserAccount, setUserBlocked } from "@/app/[locale]/(app)/admin/account-actions";
import { DeleteDialog } from "@/components/admin/delete-dialog";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { StatusPill } from "@/components/ui/status-pill";
import { useToast } from "@/hooks/use-toast";
import { useT } from "#i18n";

export type AdminUser = {
  id: string;
  full_name: string | null;
  email: string | null;
  role: string | null;
  firm_id: string | null;
  firm_name: string | null;
  is_firm_owner: boolean;
  is_super_admin: boolean;
  is_blocked: boolean;
};

export function UserList({ users, currentUserId }: { users: AdminUser[]; currentUserId: string }) {
  const t = useT();
  const router = useRouter();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [blocking, setBlocking] = useState<AdminUser | null>(null);
  const [deleting, setDeleting] = useState<AdminUser | null>(null);
  const [pending, startTransition] = useTransition();

  const needle = search.trim().toLowerCase();
  const shown = users.filter((user) =>
    [user.full_name, user.email, user.firm_name].some((value) => value?.toLowerCase().includes(needle) || !needle),
  );
  const nameOf = (user: AdminUser) => user.full_name || user.email || "this person";

  const setBlocked = (user: AdminUser, blocked: boolean) =>
    startTransition(async () => {
      const result = await setUserBlocked(user.id, blocked);
      toast({
        title: result.success ? (blocked ? "Account blocked" : "Account unblocked") : "Could not update the account",
        description: result.message,
        variant: result.success ? "success" : "destructive",
      });
      if (result.success) router.refresh();
    });

  return (
    <div className="space-y-3">
      <Input
        type="search"
        aria-label={t("Search users")}
        placeholder={t("Search name, email or firm")}
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        className="sm:max-w-sm"
      />
      {shown.length === 0 ? <p className="py-6 text-muted-foreground">{t("Nobody matches this search.")}</p> : null}
      <ul className="divide-y divide-border rounded-xl border border-border bg-card empty:hidden">
        {shown.map((user) => (
          <li key={user.id} className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">{user.full_name || t("No name")}</span>
                {user.is_super_admin ? <StatusPill tone="brand">{t("Super admin")}</StatusPill> : null}
                {user.is_firm_owner ? <StatusPill tone="info">{t("Firm owner")}</StatusPill> : null}
                {user.is_blocked ? <StatusPill tone="danger">{t("Blocked")}</StatusPill> : null}
              </div>
              <p className="break-all text-sm text-muted-foreground">{user.email || t("No email")}</p>
              <p className="text-sm text-muted-foreground">
                <span className="capitalize">{t(user.role?.replaceAll("_", " ")) || t("No role")}</span>
                {user.firm_name ? `, ${user.firm_name}` : ""}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              {user.firm_id ? (<Button asChild variant="outline" size="sm">
                  <Link href={`/admin/notices?user=${user.id}`}>{t("Send notice")}</Link>
                </Button>) : null}
              {user.is_super_admin || user.id === currentUserId ? null : (<>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={pending}
                    onClick={() => (user.is_blocked ? setBlocked(user, false) : setBlocking(user))}
                  >
                    {user.is_blocked ? t("Unblock") : t("Block")}
                  </Button>
                  {/* An owner's account goes only with the whole firm. */}
                  {user.is_firm_owner ? null : (<Button type="button" variant="ghost" size="sm" className="text-destructive" onClick={() => setDeleting(user)}>
                      {t("Delete")}
                    </Button>)}
                </>)}
            </div>
          </li>
        ))}
      </ul>

      <ConfirmDialog
        open={Boolean(blocking)}
        onOpenChange={(open) => !open && setBlocking(null)}
        onConfirm={() => blocking && setBlocked(blocking, true)}
        title={t("Block {0}?", [blocking ? nameOf(blocking) : ""])}
        description={t("They are signed out and cannot sign in, and any public listing is suspended. Their data stays, and you can unblock them later.")}
        confirmText={t("Block")}
        variant="destructive"
      />
      {deleting ? (<DeleteDialog
          title={t("Delete {0}?", [nameOf(deleting)])}
          description={t("This deletes their login, public listing and messages. Cases, clients and invoices they created stay with the firm. It cannot be undone; blocking is the safer choice.")}
          phrase="DELETE"
          onClose={() => setDeleting(null)}
          onDelete={async (typed) => {
            const result = await deleteUserAccount(deleting.id, typed);
            if (result.success) {
              setDeleting(null);
              toast({ title: "Account deleted", description: result.message, variant: "success" });
              router.refresh();
            }
            return result;
          }}
        />) : null}
    </div>
  );
}
