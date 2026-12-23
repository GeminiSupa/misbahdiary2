"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useSupabase } from "@/components/providers/supabase-provider";
import { useToast } from "@/hooks/use-toast";
import { leaveFirm } from "@/app/(app)/settings/actions";

const rowClass =
  "flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between";

/** "Sign out everywhere" and "Leave firm" controls for the Account tab. */
export function AccountActions({ isFirmOwner }: { isFirmOwner: boolean }) {
  const router = useRouter();
  const { supabase } = useSupabase();
  const { toast } = useToast();
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [confirmSignOutAll, setConfirmSignOutAll] = useState(false);
  const [isLeaving, startLeaving] = useTransition();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const signOutEverywhere = async () => {
    if (!supabase) return;
    setIsSigningOut(true);
    const { error } = await supabase.auth.signOut({ scope: "global" });
    setIsSigningOut(false);
    if (error) {
      toast({ title: "Couldn't sign out", description: "Please try again.", variant: "destructive" });
      return;
    }
    router.replace("/sign-in");
    router.refresh();
  };

  const handleLeave = () => {
    startLeaving(async () => {
      const result = await leaveFirm();
      if (!result.success) {
        toast({
          title: "Couldn't leave firm",
          description: result.message ?? "Please try again.",
          variant: "destructive",
        });
        return;
      }
      toast({ title: "You left the firm", description: "You can now join another firm or create your own." });
      router.replace("/onboarding");
      router.refresh();
    });
  };

  return (
    <>
      <div className={rowClass}>
                  <div>
            <p className="font-medium">Sign out on all devices</p>
            <p className="text-sm text-muted-foreground">
              Use this if you lost a phone or signed in on a shared computer.
            </p>
          </div>
        <Button
          variant="outline"
          className="w-full sm:w-auto"
          disabled={isSigningOut || !supabase}
          onClick={() => setConfirmSignOutAll(true)}
        >
          {isSigningOut ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Sign out everywhere
        </Button>
      </div>

      {isFirmOwner ? null : (
        <div className={rowClass}>
                      <div>
              <p className="font-medium">Leave firm</p>
              <p className="text-sm text-muted-foreground">
                You will lose access to this firm&apos;s cases and clients.
              </p>
            </div>
          <Button
            variant="destructive"
            className="w-full sm:w-auto"
            disabled={isLeaving}
            onClick={() => setConfirmLeave(true)}
          >
            {isLeaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Leave firm
          </Button>
        </div>
      )}

      <ConfirmDialog
        open={confirmSignOutAll}
        onOpenChange={setConfirmSignOutAll}
        onConfirm={signOutEverywhere}
        title="Sign out on all devices?"
        description="You'll be signed out here and on every other phone or computer using your account."
        confirmText="Sign out everywhere"
      />
      <ConfirmDialog
        open={confirmLeave}
        onOpenChange={setConfirmLeave}
        onConfirm={handleLeave}
        title="Leave this firm?"
        description="You'll immediately lose access to the firm's cases, clients and documents. A partner would need to invite you again to rejoin."
        confirmText="Leave firm"
        variant="destructive"
      />
    </>
  );
}
