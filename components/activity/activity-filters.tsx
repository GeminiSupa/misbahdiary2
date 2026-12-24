"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { useT } from "#i18n";

type ActivityFiltersProps = {
  actions: string[];
  entityTypes: string[];
};

export function ActivityFilters({ actions, entityTypes }: ActivityFiltersProps) {
  const t = useT();
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentAction = searchParams.get("action") || "all";
  const currentEntityType = searchParams.get("entity_type") || "all";

  const handleFilterChange = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "all") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    router.push(`/activity?${params.toString()}`);
  };

  const clearFilters = () => {
    router.push("/activity");
  };

  const hasFilters = currentAction !== "all" || currentEntityType !== "all";

  return (
    <div className="grid grid-cols-2 gap-3 sm:flex sm:items-end">
      <div className="min-w-0 flex-1">
        <label className="mb-2 block text-sm font-medium">{t("Action")}</label>
        <Select value={currentAction} onValueChange={(value) => handleFilterChange("action", value)}>
          <SelectTrigger>
            <SelectValue placeholder={t("All actions")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("All actions")}</SelectItem>
            {actions.map((action) => (
              <SelectItem key={action} value={action}>
                {t(action.charAt(0).toUpperCase() + action.slice(1).replace(/_/g, " "))}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="min-w-0 flex-1">
        <label className="mb-2 block text-sm font-medium">{t("Type")}</label>
        <Select
          value={currentEntityType}
          onValueChange={(value) => handleFilterChange("entity_type", value)}
        >
          <SelectTrigger>
            <SelectValue placeholder={t("All types")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("All types")}</SelectItem>
            {entityTypes.map((type) => (
              <SelectItem key={type} value={type}>
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {hasFilters && (<div className="col-span-2">
          <Button variant="outline" onClick={clearFilters} className="w-full sm:w-auto">
            <X className="h-4 w-4 shrink-0" />
            <span>{t("Clear filters")}</span>
          </Button>
        </div>)}
    </div>
  );
}
