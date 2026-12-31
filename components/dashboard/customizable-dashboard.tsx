"use client";

import { useState, useEffect } from "react";
import Link from "@/components/i18n/link";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  rectSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatTime } from "@/lib/time";
import { cn } from "@/lib/utils";
import type { DashboardWidget } from "@/lib/types/dashboard";
import { DashboardKpiCards } from "./dashboard-kpi-cards";
import { DashboardCustomizationPanel } from "./dashboard-customization-panel";
import { TemplatesWidget } from "./templates-widget";
import { AiAssistantWidget } from "./ai-assistant-widget";
import { RevenueChartCard } from "./revenue-chart-card";
import type { MonthlyDatum } from "@/lib/dashboard/metrics";
import { saveDashboardPreferences } from "@/app/[locale]/(app)/dashboard/actions";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { useFirmPlace } from "#firm-place";
import { useT } from "#i18n";

type CustomizableDashboardProps = {
  initialWidgets: DashboardWidget[];
  kpis: Array<{
    label: string;
    value: string | number;
    hint: string;
    href?: string;
  }>;
  hearingsToday: Array<{
    id: string;
    scheduled_at: string;
    matter?: {
      serial_number?: string;
      case_number?: string;
      court_name?: string;
      client_name?: string;
    } | null;
  }>;
  showHeader?: boolean;
  revenueChartData?: MonthlyDatum[];
};

export function CustomizableDashboard({
  initialWidgets,
  kpis,
  hearingsToday,
  showHeader = true,
  revenueChartData = [],
}: CustomizableDashboardProps) {
  const t = useT();
  const [widgets, setWidgets] = useState<DashboardWidget[]>(initialWidgets);
  const [isCustomizing, setIsCustomizing] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    setWidgets(initialWidgets);
  }, [initialWidgets]);

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const previousWidgets = widgets;
      const oldIndex = widgets.findIndex((item) => item.id === active.id);
      const newIndex = widgets.findIndex((item) => item.id === over.id);
      if (oldIndex < 0 || newIndex < 0) return;

      const newWidgets = arrayMove(widgets, oldIndex, newIndex).map((widget, index) => ({
        ...widget,
        position: index,
      }));

      setWidgets(newWidgets);
      const result = await saveDashboardPreferences(newWidgets);
      if (result.success) {
        router.refresh();
      } else {
        setWidgets(previousWidgets);
        toast({
          title: "Could not reorder widgets",
          description: result.message || "Your previous layout has been restored.",
          variant: "destructive",
        });
      }
    }
  };

  const handleWidgetUpdate = async (updatedWidget: DashboardWidget) => {
    const previousWidgets = widgets;
    const newWidgets = widgets.map((w) => (w.id === updatedWidget.id ? updatedWidget : w));
    setWidgets(newWidgets);

    const result = await saveDashboardPreferences(newWidgets);
    if (result.success) {
      router.refresh();
    } else {
      setWidgets(previousWidgets);
      toast({
        title: "Could not save",
        description: result.message || "Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleToggleVisibility = async (widgetId: string) => {
    const previousWidgets = widgets;
    const newWidgets = widgets.map((w) =>
      w.id === widgetId ? { ...w, isVisible: !w.isVisible } : w
    );
    setWidgets(newWidgets);

    const result = await saveDashboardPreferences(newWidgets);
    if (result.success) {
      router.refresh();
    } else {
      setWidgets(previousWidgets);
      toast({
        title: "Could not update widgets",
        description: result.message || "Your previous layout has been restored.",
        variant: "destructive",
      });
    }
  };

  const visibleWidgets = widgets.filter((w) => w.isVisible);

  return (
    <div className="space-y-4">

      {/* Customization Panel */}
      {isCustomizing && (<DashboardCustomizationPanel
          widgets={widgets}
          onUpdateWidget={handleWidgetUpdate}
          onToggleVisibility={handleToggleVisibility}
        />)}

      {/* Widgets Grid - Mobile First */}
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={visibleWidgets.map((w) => w.id)} strategy={rectSortingStrategy}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleWidgets.map((widget) => (
              <SortableWidget
                key={widget.id}
                widget={widget}
                isCustomizing={isCustomizing}
                kpis={kpis}
                hearingsToday={hearingsToday}
                revenueChartData={revenueChartData}
              />
            ))}
            {visibleWidgets.length === 0 && (<div className="rounded-xl border border-dashed border-border bg-card p-8 text-center sm:col-span-2 lg:col-span-3">
                <p className="font-medium text-foreground">{t("Everything is hidden")}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {t("Choose Customise dashboard below to turn one back on.")}
                </p>
              </div>)}
          </div>
        </SortableContext>
      </DndContext>

      {showHeader && (<div className="flex justify-end">
          <Button
            variant={isCustomizing ? "default" : "ghost"}
            size="sm"
            className="w-full sm:w-auto"
            onClick={() => setIsCustomizing(!isCustomizing)}
          >
            <Settings2 className="h-4 w-4 shrink-0" />
            <span className="whitespace-nowrap">{isCustomizing ? t("Done") : t("Customise dashboard")}</span>
          </Button>
        </div>)}
    </div>
  );
}

type SortableWidgetProps = {
  widget: DashboardWidget;
  isCustomizing: boolean;
  kpis: CustomizableDashboardProps["kpis"];
  hearingsToday: CustomizableDashboardProps["hearingsToday"];
  revenueChartData: MonthlyDatum[];
};

function SortableWidget({
  widget,
  isCustomizing,
  kpis,
  hearingsToday,
  revenueChartData,
}: SortableWidgetProps) {
  const t = useT();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: widget.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const sizeClasses = {
    small: "sm:col-span-1",
    medium: "sm:col-span-2",
    large: "sm:col-span-2 lg:col-span-3",
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "relative min-w-0",
        sizeClasses[widget.size],
        isCustomizing && "rounded-xl ring-1 ring-primary/20",
      )}
    >
      {isCustomizing && (<div className="mb-2 flex items-center justify-between gap-2 rounded-lg border border-dashed border-primary/30 bg-primary/5 px-2 py-1.5">
          <button
            type="button"
            {...attributes}
            {...listeners}
            className="flex min-h-[44px] flex-1 cursor-grab items-center justify-center gap-2 rounded-md text-sm text-muted-foreground hover:bg-muted active:cursor-grabbing sm:min-h-0 sm:flex-none sm:p-1"
            aria-label={t("Drag to reorder widget")}
          >
            <GripVertical className="h-5 w-5 shrink-0" />
            <span className="sm:hidden">{t("Drag to reorder")}</span>
          </button>
        </div>)}
      <WidgetRenderer
        widget={widget}
        kpis={kpis}
        hearingsToday={hearingsToday}
        revenueChartData={revenueChartData}
      />
    </div>
  );
}

type WidgetRendererProps = {
  widget: DashboardWidget;
  kpis: CustomizableDashboardProps["kpis"];
  hearingsToday: CustomizableDashboardProps["hearingsToday"];
  revenueChartData: MonthlyDatum[];
};

function WidgetRenderer({ widget, kpis, hearingsToday, revenueChartData }: WidgetRendererProps) {
  const t = useT();
  const style: React.CSSProperties = {
    ...(widget.colorScheme?.background && { backgroundColor: widget.colorScheme.background }),
    ...(widget.colorScheme?.foreground && { color: widget.colorScheme.foreground }),
    ...(widget.typography?.fontSize && { fontSize: widget.typography.fontSize }),
    ...(widget.typography?.fontWeight && { fontWeight: widget.typography.fontWeight }),
    ...(widget.typography?.fontFamily && { fontFamily: widget.typography.fontFamily }),
    ...(widget.typography?.lineHeight && { lineHeight: widget.typography.lineHeight }),
  };

  switch (widget.type) {
    case "kpi":
      return (
        <div style={style}>
          <DashboardKpiCards kpis={kpis} />
        </div>
      );
    case "agenda":
      return (
        <div style={style}>
          <AgendaWidget hearings={hearingsToday} />
        </div>
      );
    case "chart":
      return (
        <div style={style}>
          <RevenueChartCard data={revenueChartData} />
        </div>
      );
    case "templates":
      return (
        <div style={style}>
          <TemplatesWidget />
        </div>
      );
    case "ai_assistant":
      return (
        <div style={style}>
          <AiAssistantWidget />
        </div>
      );
    default:
      return (
        <Card style={style}>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">{t("Widget: {0}", [widget.type])}</p>
          </CardContent>
        </Card>
      );
  }
}

function AgendaWidget({ hearings }: { hearings: CustomizableDashboardProps["hearingsToday"] }) {
  const t = useT();
  const { zone } = useFirmPlace();
  return (
    <section className="sap-card">
      <div className="flex items-center justify-between gap-3 px-4 pt-3 sm:px-5 sm:pt-4">
        <h2 className="text-base font-semibold sm:text-lg">{t("Today's hearings")}</h2>
        <Link href="/calendar" className="py-2 text-sm font-semibold text-primary hover:underline">
          {t("Calendar")}
        </Link>
      </div>
      {hearings.length > 0 ? (<ul className="mt-1.5 divide-y divide-border border-t border-border">
          {hearings.map((hearing) => (
            <li key={hearing.id}>
              <Link
                href={`/calendar?hearing=${hearing.id}`}
                className="flex min-h-14 items-center gap-3 px-4 py-3 hover:bg-muted/60 sm:gap-4 sm:px-5"
              >
                <span className="w-[4.6rem] shrink-0 text-sm font-bold tabular-nums">
                  {t.date(formatTime(hearing.scheduled_at, zone))}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">
                    {hearing.matter?.client_name || hearing.matter?.serial_number || hearing.matter?.case_number || t("Matter")}
                  </span>
                  <span className="block truncate text-sm text-muted-foreground">
                    {t(hearing.matter?.court_name) ?? t("Court not set")}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>) : (<p className="px-4 pb-5 pt-1 text-sm text-muted-foreground sm:px-5">{t("No hearings today.")}</p>)}
    </section>
  );
}
