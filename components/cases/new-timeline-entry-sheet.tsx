"use client";

import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { TimelineEntryForm } from "@/components/cases/timeline-entry-form";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

type NewTimelineEntrySheetProps = {
  matterId: string;
  trigger?: React.ReactNode;
};

export function NewTimelineEntrySheet({ matterId, trigger }: NewTimelineEntrySheetProps) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm" className="flex-1 sm:flex-none">
            <Plus className="h-4 w-4 shrink-0" />
            <span>Add update</span>
          </Button>
        )}
      </SheetTrigger>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>Add update</SheetTitle>
        </SheetHeader>
        <div>
          <TimelineEntryForm
            matterId={matterId}
            onSuccess={() => setOpen(false)}
            onCancel={() => setOpen(false)}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}

