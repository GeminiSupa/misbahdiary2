"use client";

import { useTransition } from "react";
import Link from "@/components/i18n/link";
import { Loader2, Play, Square } from "lucide-react";
import { startTimer, stopTimer } from "@/app/[locale]/(app)/time/actions";
import { Elapsed } from "@/components/time/elapsed";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useT } from "#i18n";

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
  const t = useT();
  const { pending, run } = useTimerAction();
  return (
    <Button size="sm" className="flex-1 sm:flex-none" disabled={pending || disabled} onClick={() => run(() => startTimer(matterId), "Timer started")}>
      {pending ? <Loader2 className="animate-spin" /> : <Play />}{" "}{t("Start timer")}
    </Button>
  );
}

export function StopTimerButton({ id }: { id: string }) {
  const t = useT();
  const { pending, run } = useTimerAction();
  return (
    <Button size="sm" disabled={pending} onClick={() => run(() => stopTimer(id), "Time saved")}>
      {pending ? <Loader2 className="animate-spin" /> : <Square />}{" "}{t("Stop")}
    </Button>
  );
}

/** Shown in the top bar on every page while a timer runs, so it is not forgotten. */
export function TimerChip({ timer }: { timer: RunningTimer }) {
  const t = useT();
  const { pending, run } = useTimerAction();
  return (
    <div className="me-1 flex h-10 items-center rounded-lg bg-brand-soft text-sm font-semibold text-brand-text">
      <Link
        href={timer.matterId ? `/cases/${timer.matterId}#time` : "/cases"}
        className="flex h-full items-center rounded-s-lg ps-3 pe-1 hover:underline"
      >
        <span className="sr-only">{t("Timer running, open the case:")}{" "}</span>
        <Elapsed since={timer.startedAt} />
      </Link>
      <button
        type="button"
        aria-label={t("Stop timer")}
        disabled={pending}
        onClick={() => run(() => stopTimer(timer.id), "Time saved")}
        className="flex h-full w-10 items-center justify-center rounded-e-lg hover:bg-brand/20 disabled:opacity-60"
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Square className="h-4 w-4 fill-current" aria-hidden />}
      </button>
    </div>
  );
}
