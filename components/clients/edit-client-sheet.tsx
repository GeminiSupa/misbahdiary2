"use client";

import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ClientForm } from "@/components/clients/client-form";
import { Button } from "@/components/ui/button";
import { Pencil } from "lucide-react";
import type { ClientFormValues } from "@/app/(app)/clients/actions";

type EditClientSheetProps = {
  client: ClientFormValues;
  portalEnabled?: boolean;
  canSetPortalPassword?: boolean;
  trigger?: React.ReactNode;
};

export function EditClientSheet({
  client,
  portalEnabled = false,
  canSetPortalPassword = false,
  trigger,
}: EditClientSheetProps) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm" className="w-full sm:w-auto">
            <Pencil className="h-4 w-4 shrink-0" />
            <span>Edit</span>
          </Button>
        )}
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:max-w-2xl">
        <SheetHeader>
          <SheetTitle>Edit client</SheetTitle>
        </SheetHeader>
        <div className="mt-6">
          <ClientForm
            initialClient={client}
            initialPortalEnabled={portalEnabled}
            canSetPortalPassword={canSetPortalPassword}
            onSuccess={() => setOpen(false)}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}

