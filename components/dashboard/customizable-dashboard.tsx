"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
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
import { cn } from "@/lib/utils";
import type { DashboardWidget } from "@/lib/types/dashboard";
import { DashboardKpiCards } from "./dashboard-kpi-cards";
import { DashboardCustomizationPanel } from "./dashboard-customization-panel";
import { TemplatesWidget } from "./templates-widget";
import { AiAssistantWidget } from "./ai-assistant-widget";
import { RevenueChartCard } from "./revenue-chart-card";
import type { MonthlyDatum } from "@/lib/dashboard/metrics";
import { saveDashboardPreferences } from "@/app/(app)/dashboard/actions";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";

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
  const [widgets, setWidgets] = useState<DashboardWidget[]>(initialWidgets);
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [selectedWidget, setSelectedWidget] = useState<DashboardWidget | null>(null);
  const { toast } = useToast();
  const router = useRouter();

  const sensors = useSensors(
    useSensor(PointerSensor),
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
      toast({
        title: "Widget updated",
        description: "Your dashboard changes have been saved.",
      });
      router.refresh();
    } else {
      setWidgets(previousWidgets);
      toast({
        title: "Error",
        description: result.message || "Failed to save changes",
        variant: "destructive",
      });
    }
    setSelectedWidget(null);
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
      {/* Card Header - Only show if showHeader is true */}
      {showHeader && (
        <div className="sap-card-header">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-foreground sm:text-lg">Practice Overview</h2>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Customizable widgets for your practice metrics and today&apos;s agenda.
            </p>
          </div>
          <Button
            variant={isCustomizing ? "default" : "outline"}
            size="sm"
            className="w-full sm:w-auto shrink-0"
            onClick={() => {
              setIsCustomizing(!isCustomizing);
              if (isCustomizing) {
                setSelectedWidget(null);
              }
            }}
          >
            <Settings2 className="mr-2 h-4 w-4 shrink-0" />
            <span className="whitespace-nowrap">{isCustomizing ? "Done" : "Customize"}</span>
          </Button>
        </div>
      )}

      {/* Customization Panel */}
      {isCustomizing && (
        <DashboardCustomizationPanel
          widgets={widgets}
          selectedWidget={selectedWidget}
          onSelectWidget={setSelectedWidget}
          onUpdateWidget={handleWidgetUpdate}
          onToggleVisibility={handleToggleVisibility}
        />
      )}

      {/* Widgets Grid - Mobile First */}
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={visibleWidgets.map((w) => w.id)} strategy={rectSortingStrategy}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleWidgets.map((widget) => (
              <SortableWidget
                key={widget.id}
                widget={widget}
                isCustomizing={isCustomizing}
                onSelect={() => setSelectedWidget(widget)}
                kpis={kpis}
                hearingsToday={hearingsToday}
                revenueChartData={revenueChartData}
              />
            ))}
            {visibleWidgets.length === 0 && (
              <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center sm:col-span-2 lg:col-span-3">
                <p className="font-medium text-foreground">No widgets are visible</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Use Customize above to turn a widget back on.
                </p>
              </div>
            )}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}

type SortableWidgetProps = {
  widget: DashboardWidget;
  isCustomizing: boolean;
  onSelect: () => void;
  kpis: CustomizableDashboardProps["kpis"];
  hearingsToday: CustomizableDashboardProps["hearingsToday"];
  revenueChartData: MonthlyDatum[];
};

function SortableWidget({
  widget,
  isCustomizing,
  onSelect,
  kpis,
  hearingsToday,
  revenueChartData,
}: SortableWidgetProps) {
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
      {isCustomizing && (
        <div className="mb-2 flex items-center justify-between gap-2 rounded-lg border border-dashed border-primary/30 bg-primary/5 px-2 py-1.5">
          <button
            type="button"
            {...attributes}
            {...listeners}
            className="flex min-h-[44px] flex-1 cursor-grab items-center justify-center gap-2 rounded-md text-sm text-muted-foreground hover:bg-muted active:cursor-grabbing sm:min-h-0 sm:flex-none sm:p-1"
            aria-label="Drag to reorder widget"
          >
            <GripVertical className="h-5 w-5 shrink-0" />
            <span className="sm:hidden">Drag to reorder</span>
          </button>
          <Button variant="outline" size="sm" onClick={onSelect} className="shrink-0">
            <Settings2 className="h-4 w-4" />
          </Button>
        </div>
      )}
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
            <p className="text-sm text-muted-foreground">Widget: {widget.type}</p>
          </CardContent>
        </Card>
      );
  }
}

function AgendaWidget({ hearings }: { hearings: CustomizableDashboardProps["hearingsToday"] }) {
  return (
    <Card className="h-full">
      <CardContent className="p-4 sm:p-5 md:p-6">
        <div className="flex items-center justify-between mb-4 sm:mb-5">
          <h3 className="text-lg font-semibold text-foreground sm:text-xl md:text-2xl">Today&apos;s Agenda</h3>
          {hearings.length > 0 && (
            <Link
              href="/calendar"
              className="text-xs sm:text-sm text-primary hover:underline shrink-0 font-medium"
            >
              View all
            </Link>
          )}
        </div>
        {hearings.length > 0 ? (
          <div className="space-y-2.5 sm:space-y-3">
            {hearings.map((hearing) => (
              <Link
                key={hearing.id}
                href={`/calendar?hearing=${hearing.id}`}
                className="block"
              >
                <div className="flex items-center justify-between p-3 sm:p-4 rounded-lg border bg-card/50 hover:bg-card/80 hover:border-primary/30 transition-all cursor-pointer group">
                  <div className="min-w-0 flex-1 pr-3">
                    <p className="font-semibold text-sm sm:text-base md:text-lg text-foreground truncate group-hover:text-primary transition-colors">
                      {hearing.matter?.serial_number || hearing.matter?.case_number || "Matter"}
                    </p>
                    <p className="text-xs sm:text-sm text-muted-foreground truncate mt-1">
                      {hearing.matter?.court_name ?? "Court not set"}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm sm:text-base font-semibold text-foreground">
                      {new Intl.DateTimeFormat("en-PK", {
                        timeZone: "Asia/Karachi",
                        hour: "numeric",
                        minute: "2-digit",
                        hour12: true,
                      }).format(new Date(hearing.scheduled_at))}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 sm:py-8">
            <p className="text-sm sm:text-base text-muted-foreground mb-3">No hearings scheduled for today.</p>
            <Link
              href="/calendar"
              className="inline-block text-sm sm:text-base text-primary hover:underline font-medium"
            >
              Schedule a hearing
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
