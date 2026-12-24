"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Megaphone, Trash2 } from "lucide-react";
import { deleteFirm } from "@/app/(app)/admin/account-actions";
import { DeleteDialog } from "@/components/admin/delete-dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export function FirmActions({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [deleting, setDeleting] = useState(false);

  return (
    <div className="flex flex-wrap gap-2 border-t border-border pt-3">
      <Button asChild variant="outline" size="sm">
        <Link href={`/admin/notices?firm=${id}`}>
          <Megaphone className="h-4 w-4" /> Send notice
        </Link>
      </Button>
      <Button type="button" variant="ghost" size="sm" className="text-destructive" onClick={() => setDeleting(true)}>
        <Trash2 className="h-4 w-4" /> Delete firm
      </Button>
      {deleting ? (
        <DeleteDialog
          title={`Delete ${name}?`}
          description="This deletes all its cases, clients, invoices, files and messages, and the logins of its team and portal clients. It cannot be undone."
          phrase={name}
          onClose={() => setDeleting(false)}
          onDelete={async (typed) => {
            const result = await deleteFirm(id, typed);
            if (result.success) {
              setDeleting(false);
              toast({ title: "Firm deleted", description: result.message, variant: "success" });
              router.refresh();
            }
            return result;
          }}
        />
      ) : null}
    </div>
  );
}
