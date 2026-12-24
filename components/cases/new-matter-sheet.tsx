"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { CaseForm } from "@/components/cases/case-form";
import { Button } from "@/components/ui/button";
import { useT } from "#i18n";

type NewMatterSheetProps = {
  clients: Array<{ id: string; name: string }>;
  staff: Array<{ id: string; name: string }>;
  trigger?: React.ReactNode;
};

export function NewMatterSheet({ clients, staff, trigger }: NewMatterSheetProps) {
  const t = useT();
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {trigger || (<Button className="w-full sm:w-auto">
            <Plus className="h-4 w-4 shrink-0" />
            <span>{t("New matter")}</span>
          </Button>)}
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:w-[600px] lg:w-[700px]">
        <SheetHeader>
          <SheetTitle>{t("New matter")}</SheetTitle>
        </SheetHeader>
        <div>
          <CaseForm
            clients={clients}
            staff={staff}
            onSuccess={() => {
              setOpen(false);
            }}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}

