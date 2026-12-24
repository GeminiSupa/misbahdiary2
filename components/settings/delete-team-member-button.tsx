"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { deleteTeamMember } from "@/app/[locale]/(app)/settings/actions";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Trash2, Loader2 } from "lucide-react";
import { useT } from "#i18n";

type DeleteTeamMemberButtonProps = {
  member: {
    id: string;
    name: string;
    email: string;
  };
  currentUserId: string;
  firmOwnerId: string | null;
};

export function DeleteTeamMemberButton({
  member,
  currentUserId,
  firmOwnerId,
}: DeleteTeamMemberButtonProps) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const isOwner = member.id === firmOwnerId;
  const isCurrentUser = member.id === currentUserId;

  const handleDelete = () => {
    startTransition(async () => {
      const result = await deleteTeamMember(member.id);

      if (result.success) {
        toast({
          title: "Team Member Removed",
          description: result.message || "Team member has been removed successfully.",
          variant: "success",
        });
        setOpen(false);
        router.refresh();
      } else {
        toast({
          title: "Error",
          description: result.message || "Failed to delete team member.",
          variant: "destructive",
        });
      }
    });
  };

  if (isOwner || isCurrentUser) {
    return null; // Don't show delete button for owner or current user
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" aria-label={t("Remove {0}", [member.name])}>
          <Trash2 className="h-4 w-4 shrink-0" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("Remove {0}?", [member.name])}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("This permanently deletes the account of {0}. It cannot be undone.", [member.email])}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>{t("Cancel")}</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={isPending}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {isPending ? (<>
                <Loader2 className="me-2 h-4 w-4 shrink-0 animate-spin" />
                <span>{t("Removing...")}</span>
              </>) : (<>
                <span>{t("Remove")}</span>
              </>)}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
