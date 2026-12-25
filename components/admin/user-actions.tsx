"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteUserAccount, setUserBlocked } from "@/app/[locale]/(app)/admin/account-actions";
import { DeleteDialog } from "@/components/admin/delete-dialog";
import Link from "@/components/i18n/link";
import { ActionButton } from "@/components/office/action-button";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useT } from "#i18n";

export type UserForActions = { id: string; name: string; hasFirm: boolean; isOwner: boolean; isBlocked: boolean; isProtected: boolean };

/** Message, block and delete one person. Super admins and yourself are protected. */
export function UserActions({ user }: { user: UserForActions }) {
  const t = useT();
  const router = useRouter();
  const { toast } = useToast();
  const [deleting, setDeleting] = useState(false);

  return (
    <div className="flex flex-wrap gap-2">
      {user.hasFirm ? <Button asChild variant="outline" size="sm"><Link href={`/admin/notices?user=${user.id}`}>{t("Send notice")}</Link></Button> : null}
      {user.isProtected ? null : (
        <>
          {user.isBlocked ? (
            <ActionButton action={() => setUserBlocked(user.id, false)} label="Unblock" done="Account unblocked" />
          ) : (
            <ActionButton
              action={() => setUserBlocked(user.id, true)} label="Block" done="Account blocked"
              confirm={{
                title: t("Block {0}?", [user.name]),
                description: "They are signed out and cannot sign in, and any public listing is suspended. Their data stays, and you can unblock them later.",
                button: "Block",
              }}
            />
          )}
          {/* An owner's account goes only with the whole firm. */}
          {user.isOwner ? null : <Button type="button" variant="ghost" size="sm" className="text-destructive" onClick={() => setDeleting(true)}>{t("Delete")}</Button>}
        </>
      )}
      {deleting ? (
        <DeleteDialog
          title={t("Delete {0}?", [user.name])}
          description={t("This deletes their login, public listing and messages. Cases, clients and invoices they created stay with the firm. It cannot be undone; blocking is the safer choice.")}
          phrase="DELETE"
          onClose={() => setDeleting(false)}
          onDelete={async (typed) => {
            const result = await deleteUserAccount(user.id, typed);
            if (result.success) {
              toast({ title: "Account deleted", description: result.message, variant: "success" });
              router.replace("/admin/users");
            }
            return result;
          }}
        />
      ) : null}
    </div>
  );
}
