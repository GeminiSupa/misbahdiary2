"use client";

import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { EditInvoiceForm } from "@/components/billing/edit-invoice-form";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { InvoiceFormValues } from "@/app/(app)/billing/actions";

type EditInvoiceSheetProps = {
  invoiceId: string;
  invoice: InvoiceFormValues & { id: string };
  clients: Array<{ id: string; label: string }>;
  matters: Array<{ id: string; label: string }>;
  unbilledTimeEntries: Array<{
    id: string;
    label: string;
    amount: number;
  }>;
  linkedTimeEntries?: Array<{
    id: string;
    label: string;
    amount: number;
  }>;
  trigger?: React.ReactNode;
  variant?: "default" | "outline" | "secondary" | "ghost";
  size?: "default" | "sm" | "lg" | "icon";
};

export function EditInvoiceSheet({
  invoiceId,
  invoice,
  clients,
  matters,
  unbilledTimeEntries,
  linkedTimeEntries = [],
  trigger,
  variant = "outline",
  size = "sm",
}: EditInvoiceSheetProps) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {trigger || (
          <Button variant={variant} size={size}>
            <Pencil className="h-4 w-4 shrink-0" />
            <span>Edit</span>
          </Button>
        )}
      </SheetTrigger>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>Edit invoice</SheetTitle>
        </SheetHeader>
        <div>
          <EditInvoiceForm
            invoiceId={invoiceId}
            invoice={invoice}
            clients={clients}
            matters={matters}
            unbilledTimeEntries={unbilledTimeEntries}
            linkedTimeEntries={linkedTimeEntries}
            onSuccess={() => setOpen(false)}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
