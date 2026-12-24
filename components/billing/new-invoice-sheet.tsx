"use client";

import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { InvoiceForm } from "@/components/billing/invoice-form";
import { Plus } from "lucide-react";
import type { BillableTime } from "@/components/billing/time-entry-picker";
import { Button } from "@/components/ui/button";

type NewInvoiceSheetProps = {
  clients: Array<{ id: string; label: string }>;
  matters: Array<{ id: string; label: string }>;
  unbilledTimeEntries: BillableTime[];
  trigger?: React.ReactNode;
  variant?: "default" | "outline" | "secondary";
  size?: "default" | "sm" | "lg" | "icon";
};

export function NewInvoiceSheet({
  clients,
  matters,
  unbilledTimeEntries,
  trigger,
  variant = "default",
  size = "default",
}: NewInvoiceSheetProps) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {trigger || (
          <Button variant={variant} size={size} className="w-full sm:w-auto">
            <Plus className="h-4 w-4 shrink-0" />
          <span>New invoice</span>
          </Button>
        )}
      </SheetTrigger>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>New invoice</SheetTitle>
        </SheetHeader>
        <div>
          <InvoiceForm
            clients={clients}
            matters={matters}
            unbilledTimeEntries={unbilledTimeEntries}
            onSuccess={() => setOpen(false)}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}

