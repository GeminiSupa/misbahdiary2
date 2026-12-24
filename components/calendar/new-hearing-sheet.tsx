"use client";

import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { HearingForm } from "@/components/calendar/hearing-form";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "#i18n";

type NewHearingSheetProps = {
  matters: Array<{ id: string; label: string }>;
  trigger?: React.ReactNode;
  variant?: "default" | "outline" | "secondary";
  size?: "default" | "sm" | "lg" | "icon";
};

export function NewHearingSheet({
  matters,
  trigger,
  variant = "default",
  size = "default",
}: NewHearingSheetProps) {
  const t = useT();
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {trigger || (<Button variant={variant} size={size} className="w-full sm:w-auto">
            <Plus className="h-4 w-4 shrink-0" />
            <span>{t("Schedule hearing")}</span>
          </Button>)}
      </SheetTrigger>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>{t("Schedule hearing")}</SheetTitle>
        </SheetHeader>
        <div>
          <HearingForm matters={matters} onSuccess={() => setOpen(false)} />
        </div>
      </SheetContent>
    </Sheet>
  );
}

