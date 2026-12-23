"use client";

import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { EditMatterForm } from "@/components/cases/edit-matter-form";
import { Button } from "@/components/ui/button";
import { Edit } from "lucide-react";
import type { UpdateMatterFormValues } from "@/app/(app)/cases/[id]/actions";

type EditMatterSheetProps = {
  aiReady?: boolean;
  matter: UpdateMatterFormValues;
  clients: Array<{ id: string; label: string }>;
  staff: Array<{ id: string; label: string }>;
  trigger?: React.ReactNode;
};

export function EditMatterSheet({ matter, clients, staff, trigger, aiReady }: EditMatterSheetProps) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm">
            <Edit className="h-4 w-4 shrink-0" />
            <span>Edit</span>
          </Button>
        )}
      </SheetTrigger>
      <SheetContent side="right" className="lg:w-[640px]">
        <SheetHeader>
          <SheetTitle>Edit matter</SheetTitle>
        </SheetHeader>
        <div>
          <EditMatterForm
            matter={matter}
            clients={clients}
            staff={staff}
            aiReady={aiReady}
            onSuccess={() => setOpen(false)}
            onCancel={() => setOpen(false)}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}

