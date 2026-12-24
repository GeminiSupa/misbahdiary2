"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "@/components/i18n/link";
import {
  DndContext,
  MouseSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { updateMatterStatus } from "@/app/[locale]/(app)/cases/actions";
import { NativeSelect } from "@/components/ui/native-select";
import type { CaseItem } from "@/components/cases/types";
import { matterStatusOptions, type MatterStatusOption } from "@/lib/constants/cases";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useT } from "#i18n";

type Stage = {
  key: string;
  title: string;
  /** Every matter status shown in this column. The first one is set when a card is dropped here. */
  statuses: readonly MatterStatusOption[];
};

const STAGES: Stage[] = [
  { key: "new", title: "New", statuses: ["fresh diary"] },
  { key: "pending", title: "Pending", statuses: ["pending", "sine die adjourned"] },
  { key: "court", title: "Execution & appeals", statuses: ["execution", "revision", "review", "appeal"] },
  { key: "closed", title: "Closed", statuses: ["disposed off", "decided"] },
];

const stageForStatus = (status: string) =>
  STAGES.find((stage) => (stage.statuses as readonly string[]).includes(status)) ?? STAGES[1];

export function MatterKanbanBoard({ cases }: { cases: CaseItem[] }) {
  const { toast } = useToast();
  const [moved, setMoved] = useState<Record<string, string>>({});
  const [, startTransition] = useTransition();

  // A short press starts a drag on touch, so swiping still scrolls the board.
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
  );

  const columns = useMemo(
    () =>
      STAGES.map((stage) => ({
        stage,
        items: cases
          .map((item) => (moved[item.id] ? { ...item, status: moved[item.id] } : item))
          .filter((item) => stageForStatus(item.status) === stage)
          .sort((a, b) => a.serialNumber.localeCompare(b.serialNumber)),
      })),
    [cases, moved],
  );

  const changeStatus = (matterId: string, status: MatterStatusOption) => {
    setMoved((prev) => ({ ...prev, [matterId]: status }));
    startTransition(async () => {
      let message: string | undefined;
      try {
        const result = await updateMatterStatus({ matterId, matterStatus: status });
        if (!result.success) message = result.message ?? "Please try again.";
      } catch {
        message = "Check your connection and try again.";
      }
      setMoved((prev) => {
        const next = { ...prev };
        delete next[matterId];
        return next;
      });
      if (message) toast({ title: "Status not changed", description: message, variant: "destructive" });
    });
  };

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    const target = STAGES.find((stage) => stage.key === over?.id);
    const item = cases.find((entry) => entry.id === active.id);
    if (!target || !item) return;
    if (stageForStatus(moved[item.id] ?? item.status) === target) return;
    changeStatus(item.id, target.statuses[0]);
  };

  return (
    <DndContext sensors={sensors} onDragEnd={onDragEnd}>
      <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 lg:mx-0 lg:grid lg:snap-none lg:grid-cols-4 lg:px-0">
        {columns.map(({ stage, items }) => (
          <Column key={stage.key} stage={stage} count={items.length}>
            {items.map((item) => (
              <BoardCard key={item.id} item={item} onStatus={(status) => changeStatus(item.id, status)} />
            ))}
          </Column>
        ))}
      </div>
    </DndContext>
  );
}

function Column({ stage, count, children }: { stage: Stage; count: number; children: React.ReactNode }) {
  const t = useT();
  const { setNodeRef, isOver } = useDroppable({ id: stage.key });
  return (
    <section
      ref={setNodeRef}
      className={cn(
        "flex min-h-64 w-[82vw] max-w-80 shrink-0 snap-center flex-col rounded-xl bg-secondary/70 p-2.5 lg:w-auto lg:max-w-none",
        isOver && "ring-2 ring-ring",
      )}
    >
      <h3 className="flex items-center justify-between px-1.5 pb-2.5 pt-1 text-sm font-semibold">
        {t(stage.title)}
        <span className="text-muted-foreground tabular-nums">{count}</span>
      </h3>
      <div className="space-y-2">
        {count > 0 ? children : <p className="px-1.5 py-6 text-center text-sm text-muted-foreground">{t("Nothing here")}</p>}
      </div>
    </section>
  );
}

function BoardCard({ item, onStatus }: { item: CaseItem; onStatus: (status: MatterStatusOption) => void }) {
  const t = useT();
  const { listeners, setNodeRef, transform, isDragging } = useDraggable({ id: item.id });
  return (
    <article
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform) }}
      className={cn(
        "rounded-lg border border-border bg-card p-3 [-webkit-touch-callout:none]",
        isDragging && "relative z-10 shadow-lg",
      )}
    >
      <div {...listeners} className="cursor-grab select-none active:cursor-grabbing">
        <Link href={`/cases/${item.id}`} draggable={false} className="block hover:underline">
          <span className="block truncate font-semibold">{item.clientName ?? t("No client")}</span>
        </Link>
        <p className="mt-0.5 truncate text-sm text-muted-foreground">
          {item.serialNumber}
          {item.caseNumber ? ` · ${item.caseNumber}` : ""}
        </p>
        <p className="mt-1 truncate text-sm text-muted-foreground">{t(item.courtName) ?? t("Court not set")}</p>
      </div>
      {/* Works without dragging, for touch and keyboard. */}
      <NativeSelect
        aria-label={t("Status of {0}", [item.serialNumber])}
        value={item.status}
        onChange={(event) => onStatus(event.target.value as MatterStatusOption)}
        className="mt-2.5"
      >
        {matterStatusOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {t(option.label)}
          </option>
        ))}
      </NativeSelect>
    </article>
  );
}
