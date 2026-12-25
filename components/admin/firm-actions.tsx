"use client";

import { useState } from "react";
import Link from "@/components/i18n/link";
import { useRouter } from "next/navigation";
import { Megaphone, Pause, Play, Trash2 } from "lucide-react";
import { deleteFirm } from "@/app/[locale]/(app)/admin/account-actions";
import { setFirmPaused } from "@/app/[locale]/(app)/admin/plan-actions";
import { DeleteDialog } from "@/components/admin/delete-dialog";
import { ActionButton } from "@/components/office/action-button";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useT } from "#i18n";

export function FirmActions({ id, name, paused }: { id: string; name: string; paused: boolean }) {
  const t = useT();
  const router = useRouter();
  const { toast } = useToast();
  const [deleting, setDeleting] = useState(false);

  return (
    <div className="flex flex-wrap gap-2">
      <Button asChild variant="outline" size="sm">
        <Link href={`/admin/notices?firm=${id}`}>
          <Megaphone className="h-4 w-4" />{" "}{t("Send notice")}
        </Link>
      </Button>
      {paused ? (
        <ActionButton action={() => setFirmPaused(id, false)} icon={<Play />} label="Open again" done="The firm can use the app again" />
      ) : (
        <ActionButton
          action={() => setFirmPaused(id, true)}
          icon={<Pause />}
          label="Pause firm"
          done="Firm paused"
          confirm={{ title: "Pause this firm?", description: "Its team is signed out and sees a page asking them to contact you. Clients cannot use the portal. Nothing is deleted.", button: "Pause firm" }}
        />
      )}
      <Button type="button" variant="ghost" size="sm" className="text-destructive" onClick={() => setDeleting(true)}>
        <Trash2 className="h-4 w-4" />{" "}{t("Delete firm")}
      </Button>
      {deleting ? (<DeleteDialog
          title={t("Delete {0}?", [name])}
          description={t("This deletes all its cases, clients, invoices, files and messages, and the logins of its team and portal clients. It cannot be undone.")}
          phrase={name}
          onClose={() => setDeleting(false)}
          onDelete={async (typed) => {
            const result = await deleteFirm(id, typed);
            if (result.success) {
              toast({ title: "Firm deleted", description: result.message, variant: "success" });
              router.replace("/admin/firms");
            }
            return result;
          }}
        />) : null}
    </div>
  );
}
