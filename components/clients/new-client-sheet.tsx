"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ClientForm } from "@/components/clients/client-form";
import { useT } from "#i18n";

export function NewClientSheet({ canSetPortalPassword = false }: { canSetPortalPassword?: boolean }) {
  const t = useT();
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="default" className="w-full sm:w-auto">
          <Plus className="h-4 w-4 shrink-0" />
          <span>{t("New client")}</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>{t("New client")}</SheetTitle>
        </SheetHeader>
        <div className="mt-4">
          <ClientForm
            canSetPortalPassword={canSetPortalPassword}
            onSuccess={() => {
              setOpen(false);
            }}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}

