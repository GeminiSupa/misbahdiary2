"use client";

import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { FeeTotalForm } from "@/components/cases/fee-total-form";
import { Button } from "@/components/ui/button";
import { Settings } from "lucide-react";
import { useT } from "#i18n";

type FeeTotalSheetProps = {
  matterId: string;
  currentTotal?: number;
  currentPaid?: number;
  trigger?: React.ReactNode;
};

export function FeeTotalSheet({
  matterId,
  currentTotal = 0,
  currentPaid = 0,
  trigger,
}: FeeTotalSheetProps) {
  const t = useT();
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {trigger || (<Button variant="outline" size="sm" className="flex-1 sm:flex-none">
            <Settings className="h-4 w-4 shrink-0" />
            <span className="whitespace-nowrap">{t("Set total fee")}</span>
          </Button>)}
      </SheetTrigger>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>{t("Set total fee")}</SheetTitle>
        </SheetHeader>
        <div>
          <FeeTotalForm
            matterId={matterId}
            currentTotal={currentTotal}
            currentPaid={currentPaid}
            onSuccess={() => setOpen(false)}
            onCancel={() => setOpen(false)}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}

