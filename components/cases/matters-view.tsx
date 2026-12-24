"use client";

import { useMemo, useState } from "react";
import { Briefcase, Columns3, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { NativeSelect } from "@/components/ui/native-select";
import { SearchInput } from "@/components/ui/search-input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CaseBoard } from "@/components/cases/case-board";
import { MatterKanbanBoard } from "@/components/cases/matter-kanban-board";
import { matchesCase, type CaseItem } from "@/components/cases/types";
import { matterStatusOptions } from "@/lib/constants/cases";
import { useT } from "#i18n";

export function MattersView({ cases }: { cases: CaseItem[] }) {
  const t = useT();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [view, setView] = useState("list");

  const searched = useMemo(() => cases.filter((item) => matchesCase(item, query)), [cases, query]);
  const listed = useMemo(
    () => (status === "all" ? searched : searched.filter((item) => item.status === status)),
    [searched, status],
  );
  const filtering = query.trim() !== "" || (view === "list" && status !== "all");

  if (cases.length === 0) {
    return (
      <EmptyState
        icon={<Briefcase />}
        title={t("No matters yet")}
        description={t("Create your first matter to track its hearings, documents and fees in one place.")}
      />
    );
  }

  return (
    <Tabs value={view} onValueChange={setView} className="space-y-3">
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder={t("Search client, case number, court")}
          className="lg:max-w-sm"
        />
        <div className="flex gap-2 lg:ms-auto">
          {view === "list" ? (<NativeSelect
              aria-label={t("Filter by status")}
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="lg:w-48"
            >
              <option value="all">{t("All statuses")}</option>
              {matterStatusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {t(option.label)}
                </option>
              ))}
            </NativeSelect>) : null}
          <TabsList className={view === "list" ? "shrink-0" : "w-full lg:w-auto"}>
            <TabsTrigger value="list" className="flex-1 gap-1.5">
              <List className="h-4 w-4 shrink-0" aria-hidden />
              {t("List")}
            </TabsTrigger>
            <TabsTrigger value="board" className="flex-1 gap-1.5">
              <Columns3 className="h-4 w-4 shrink-0" aria-hidden />
              {t("Board")}
            </TabsTrigger>
          </TabsList>
        </div>
      </div>

      <TabsContent value="list">
        {listed.length > 0 ? (<>
            <p className="mb-2 text-sm text-muted-foreground">
              {filtering ? t("{0} of {1} matters", [listed.length, cases.length]) : `${cases.length} ${cases.length === 1 ? t("matter") : t("matters")}`}
            </p>
            <CaseBoard cases={listed} />
          </>) : (<EmptyState
            title={t("No matters match")}
            description={t("Try a different search or status.")}
            action={<Button
                variant="outline"
                onClick={() => {
                  setQuery("");
                  setStatus("all");
                }}
              >
                {t("Clear filters")}
              </Button>}
          />)}
      </TabsContent>
      <TabsContent value="board">
        <MatterKanbanBoard cases={searched} />
      </TabsContent>
    </Tabs>
  );
}
