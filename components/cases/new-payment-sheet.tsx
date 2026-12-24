"use client";

import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { PaymentForm } from "@/components/cases/payment-form";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useT } from "#i18n";

type NewPaymentSheetProps = {
  matterId: string;
  currentTotal?: number;
  currentPaid?: number;
  trigger?: React.ReactNode;
};

export function NewPaymentSheet({
  matterId,
  currentTotal = 0,
  currentPaid = 0,
  trigger,
}: NewPaymentSheetProps) {
  const t = useT();
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {trigger || (<Button variant="default" size="sm" className="flex-1 sm:flex-none">
            <Plus className="h-4 w-4 shrink-0" />
            <span>{t("Record payment")}</span>
          </Button>)}
      </SheetTrigger>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>{t("Record payment")}</SheetTitle>
        </SheetHeader>
        <div>
          <PaymentForm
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

