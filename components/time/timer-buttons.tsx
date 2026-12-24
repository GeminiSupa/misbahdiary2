"use client";

import { useTransition } from "react";
import Link from "next/link";
import { Loader2, Play, Square } from "lucide-react";
import { startTimer, stopTimer } from "@/app/(app)/time/actions";
import { Elapsed } from "@/components/time/elapsed";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export type RunningTimer = { id: string; startedAt: string; matterId: string | null };

function useTimerAction() {
  const { toast } = useToast();
  const [pending, startTransition] = useTransition();
  const run = (action: () => ReturnType<typeof stopTimer>, done: string) =>
    startTransition(async () => {
      const result = await action().catch(() => ({ success: false, message: "Could not reach the server. Please try again." }));
      toast({
        title: result.success ? done : "That did not work",
        description: result.message,
        variant: result.success ? "success" : "destructive",
      });
    });
  return { pending, run };
}

export function StartTimerButton({ matterId, disabled }: { matterId: string; disabled?: boolean }) {
  const { pending, run } = useTimerAction();
  return (
    <Button size="sm" className="flex-1 sm:flex-none" disabled={pending || disabled} onClick={() => run(() => startTimer(matterId), "Timer started")}>
      {pending ? <Loader2 className="animate-spin" /> : <Play />} Start timer
    </Button>
  );
}

export function StopTimerButton({ id }: { id: string }) {
  const { pending, run } = useTimerAction();
  return (
    <Button size="sm" disabled={pending} onClick={() => run(() => stopTimer(id), "Time saved")}>
      {pending ? <Loader2 className="animate-spin" /> : <Square />} Stop
    </Button>
  );
}

/** Shown in the top bar on every page while a timer runs, so it is not forgotten. */
export function TimerChip({ timer }: { timer: RunningTimer }) {
  const { pending, run } = useTimerAction();
  return (
    <div className="mr-1 flex h-10 items-center rounded-lg bg-brand-soft text-sm font-semibold text-brand-text">
      <Link
        href={timer.matterId ? `/cases/${timer.matterId}#time` : "/cases"}
        className="flex h-full items-center rounded-l-lg pl-3 pr-1 hover:underline"
      >
        <span className="sr-only">Timer running, open the case: </span>
        <Elapsed since={timer.startedAt} />
      </Link>
      <button
        type="button"
        aria-label="Stop timer"
        disabled={pending}
        onClick={() => run(() => stopTimer(timer.id), "Time saved")}
        className="flex h-full w-10 items-center justify-center rounded-r-lg hover:bg-brand/20 disabled:opacity-60"
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Square className="h-4 w-4 fill-current" aria-hidden />}
      </button>
    </div>
  );
}
