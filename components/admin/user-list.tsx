"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteUsers, setUsersBlocked } from "@/app/[locale]/(app)/admin/account-actions";
import { BulkBar, PickBox } from "@/components/admin/bulk-bar";
import { DeleteDialog } from "@/components/admin/delete-dialog";
import Link from "@/components/i18n/link";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { StatusPill } from "@/components/ui/status-pill";
import { useToast } from "@/hooks/use-toast";
import { formatDate } from "@/lib/time";
import { useT } from "#i18n";

export type UserRow = {
  id: string; full_name: string | null; email: string | null; role: string | null; firm_id: string | null; firm_name: string | null;
  is_firm_owner: boolean; is_super_admin: boolean; is_blocked: boolean; is_portal_client: boolean; email_confirmed: boolean;
  last_seen: string | null; created_at: string; quiet: boolean;
};

const FILTERS: Record<string, { label: string; test: (user: UserRow) => boolean }> = {
  all: { label: "All users", test: () => true },
  owners: { label: "Firm owners", test: (user) => user.is_firm_owner },
  team: { label: "Team members", test: (user) => Boolean(user.firm_id) && !user.is_firm_owner },
  clients: { label: "Portal clients", test: (user) => user.is_portal_client },
  none: { label: "Without a firm", test: (user) => !user.firm_id && !user.is_portal_client && !user.is_super_admin },
  quiet: { label: "Not active for 30 days", test: (user) => user.quiet },
  blocked: { label: "Blocked", test: (user) => user.is_blocked },
};

export function UserList({ users, currentUserId, initialShow }: { users: UserRow[]; currentUserId: string; initialShow: string }) {
  const t = useT();
  const router = useRouter();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [show, setShow] = useState(Object.hasOwn(FILTERS, initialShow) ? initialShow : "all");
  const [picked, setPicked] = useState<string[]>([]);
  const [asking, setAsking] = useState<"block" | "delete" | null>(null);
  const [pending, startTransition] = useTransition();

  const needle = search.trim().toLowerCase();
  const shown = users
    .filter(FILTERS[show].test)
    .filter((user) => !needle || [user.full_name, user.email, user.firm_name].some((value) => value?.toLowerCase().includes(needle)));
  const canPick = (user: UserRow) => !user.is_super_admin && user.id !== currentUserId;
  const pickable = shown.filter(canPick);
  // Only what is on screen can be acted on.
  const chosen = pickable.filter((user) => picked.includes(user.id));
  const ids = chosen.map((user) => user.id);
  // An owner's account goes only with the whole firm.
  const deletable = chosen.filter((user) => !user.is_firm_owner);
  const owners = chosen.length - deletable.length;
  const nameOf = (user: UserRow) => user.full_name || user.email || t("No name");

  const block = (blocked: boolean) =>
    startTransition(async () => {
      const result = await setUsersBlocked(ids, blocked);
      toast({
        title: result.success ? (blocked ? "Accounts blocked" : "Accounts unblocked") : "Some accounts were not changed",
        description: result.message,
        variant: result.success ? "success" : "destructive",
      });
      if (result.success) setPicked([]);
    });

  return (
    <div className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-[2fr_1fr]">
        <Input type="search" aria-label={t("Search users")} placeholder={t("Search name, email or firm")} value={search} onChange={(event) => setSearch(event.target.value)} />
        <NativeSelect aria-label={t("Show")} value={show} onChange={(event) => setShow(event.target.value)}>
          {Object.entries(FILTERS).map(([value, { label }]) => <option key={value} value={value}>{t(label)}</option>)}
        </NativeSelect>
      </div>
      {shown.length === 0 ? <p className="py-6 text-muted-foreground">{t("Nobody matches this search.")}</p> : (
        <div className="rounded-xl border border-border bg-card">
          <div className="flex items-center gap-3 border-b border-border px-4 py-3 text-sm text-muted-foreground">
            <PickBox label={t("Select all")} disabled={!pickable.length} checked={pickable.length > 0 && chosen.length === pickable.length} onChange={(on) => setPicked(on ? pickable.map((user) => user.id) : [])} />
            {t("{0} of {1} accounts", [shown.length, users.length])}
          </div>
          <ul className="divide-y divide-border">
            {shown.map((user) => (
              <li key={user.id} className="flex items-start gap-3 p-4">
                <PickBox label={t("Select {0}", [nameOf(user)])} disabled={!canPick(user)} checked={picked.includes(user.id)} onChange={(on) => setPicked(on ? [...picked, user.id] : picked.filter((id) => id !== user.id))} />
                <div className="min-w-0 flex-1 lg:flex lg:items-center lg:justify-between lg:gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/admin/users/${user.id}`} className="font-semibold underline-offset-4 hover:underline">{user.full_name || t("No name")}</Link>
                      {user.is_super_admin ? <StatusPill tone="brand">{t("Super admin")}</StatusPill> : null}
                      {user.is_firm_owner ? <StatusPill tone="info">{t("Firm owner")}</StatusPill> : null}
                      {user.is_portal_client ? <StatusPill>{t("Portal client")}</StatusPill> : null}
                      {user.is_blocked ? <StatusPill tone="danger">{t("Blocked")}</StatusPill> : null}
                      {user.email_confirmed ? null : <StatusPill tone="warning">{t("Email not confirmed")}</StatusPill>}
                    </div>
                    <p className="break-all text-sm text-muted-foreground">{user.email || t("No email")}</p>
                  </div>
                  <p className="text-sm text-muted-foreground lg:shrink-0 lg:text-end">
                    <span className="capitalize">{t(user.role?.replaceAll("_", " ")) || t("No role")}</span>{user.firm_name ? `, ${user.firm_name}` : ""}
                    <span className="block">{user.last_seen ? t("Last used {0}", [t.date(formatDate(user.last_seen))]) : t("Never used")} · {t("Joined {0}", [t.date(formatDate(user.created_at))])}</span>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
      <BulkBar count={ids.length} onClear={() => setPicked([])}>
        <Button type="button" variant="outline" size="sm" disabled={pending} onClick={() => setAsking("block")}>{t("Block")}</Button>
        <Button type="button" variant="outline" size="sm" disabled={pending} onClick={() => block(false)}>{t("Unblock")}</Button>
        <Button type="button" variant="destructive" size="sm" disabled={pending || !deletable.length} onClick={() => setAsking("delete")}>{t("Delete")}</Button>
      </BulkBar>

      <ConfirmDialog
        open={asking === "block"} onOpenChange={(open) => !open && setAsking(null)} onConfirm={() => block(true)}
        title={t("Block {0} accounts?", [ids.length])}
        description="They are signed out and cannot sign in, and any public listing is suspended. Their data stays, and you can unblock them later."
        confirmText="Block" variant="destructive"
      />
      {asking === "delete" ? (
        <DeleteDialog
          title={t("Delete {0} accounts?", [deletable.length])}
          description={[
            t("This deletes their logins, public listings and messages. Cases, clients and invoices they created stay with the firm. It cannot be undone; blocking is the safer choice."),
            owners ? t("Firm owners you selected are left out ({0}). Their account goes only with the whole firm.", [owners]) : "",
            deletable.map(nameOf).join(t(", ")),
          ].filter(Boolean).join(" ")}
          phrase={`DELETE ${deletable.length}`}
          onClose={() => setAsking(null)}
          onDelete={async (typed) => {
            const result = await deleteUsers(deletable.map((user) => user.id), typed);
            router.refresh();
            if (result.success) {
              setAsking(null);
              setPicked([]);
              toast({ title: "Accounts deleted", description: result.message, variant: "success" });
            }
            return result;
          }}
        />
      ) : null}
    </div>
  );
}
