"use client";

import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import type { DashboardWidget, WidgetSize } from "@/lib/types/dashboard";
import { useT } from "#i18n";

type DashboardCustomizationPanelProps = {
  widgets: DashboardWidget[];
  onUpdateWidget: (widget: DashboardWidget) => void;
  onToggleVisibility: (widgetId: string) => void;
};

const WIDGET_NAMES: Record<string, string> = {
  kpi: "Key numbers",
  chart: "Invoiced, last 6 months",
  agenda: "Today's hearings",
  recent_activity: "Recent activity",
  quick_actions: "Quick actions",
  templates: "Templates",
  ai_assistant: "AI assistant",
};

const widgetName = (type: string) =>
  WIDGET_NAMES[type] ?? type.charAt(0).toUpperCase() + type.slice(1).replace(/[-_]/g, " ");

export function DashboardCustomizationPanel({
  widgets,
  onUpdateWidget,
  onToggleVisibility,
}: DashboardCustomizationPanelProps) {
  const t = useT();
  return (
    <section className="rounded-xl border border-border bg-card" aria-label={t("Customize dashboard")}>
      <p className="border-b border-border px-4 py-3 text-sm text-muted-foreground">
        {t("Choose what to show. Drag a card below to move it.")}
      </p>
      <ul className="divide-y divide-border">
        {widgets.map((widget) => {
          const name = t(widgetName(widget.type));
          return (
            <li key={widget.id} className="flex items-center gap-2 px-4 py-2">
              <span className="min-w-0 flex-1 truncate font-medium">{name}</span>
              <NativeSelect
                aria-label={t("Size of {0}", [name])}
                className="w-28"
                value={widget.size}
                onChange={(event) => onUpdateWidget({ ...widget, size: event.target.value as WidgetSize })}
              >
                <option value="small">{t("Small")}</option>
                <option value="medium">{t("Medium")}</option>
                <option value="large">{t("Large")}</option>
              </NativeSelect>
              <Button
                variant="ghost"
                size="icon"
                aria-pressed={widget.isVisible}
                aria-label={widget.isVisible ? t("Hide {0}", [name]) : t("Show {0}", [name])}
                onClick={() => onToggleVisibility(widget.id)}
              >
                {widget.isVisible ? <Eye className="h-5 w-5" /> : <EyeOff className="h-5 w-5 text-muted-foreground" />}
              </Button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
