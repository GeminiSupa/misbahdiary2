import { cn } from "@/lib/utils";

export type Tone = "neutral" | "info" | "success" | "warning" | "danger" | "brand";

const tones: Record<Tone, string> = {
  neutral: "bg-secondary text-secondary-foreground",
  info: "bg-info-soft text-info",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-destructive-soft text-destructive",
  brand: "bg-brand-soft text-brand-text",
};

const statusTones: Record<string, Tone> = {
  // matters
  "fresh diary": "brand",
  pending: "warning",
  execution: "info",
  revision: "info",
  review: "info",
  appeal: "info",
  decided: "success",
  "disposed off": "neutral",
  "sine die adjourned": "neutral",
  // hearings
  scheduled: "info",
  adjourned: "warning",
  completed: "success",
  cancelled: "neutral",
  // invoices
  draft: "neutral",
  sent: "info",
  paid: "success",
  overdue: "danger",
  void: "neutral",
};

export const toneForStatus = (status: string): Tone => statusTones[status] ?? "neutral";

export function StatusPill({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold leading-none",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
