"use client";

import { useTransition } from "react";
import { setPaperStatus } from "@/app/[locale]/(app)/immigration/actions";
import { NativeSelect } from "@/components/ui/native-select";
import { useToast } from "@/hooks/use-toast";
import { CHECKLIST_STATUS, type ChecklistStatus } from "@/lib/immigration/case-options";
import { useT } from "#i18n";

export function PaperStatus({ matterId, id, title, status, needsTranslation }: { matterId: string; id: string; title: string; status: ChecklistStatus; needsTranslation: boolean }) {
  const t = useT();
  const { toast } = useToast();
  const [pending, startTransition] = useTransition();
  return (
    <NativeSelect
      aria-label={t("Status of {0}", [t(title)])}
      className="w-40 shrink-0"
      value={status}
      disabled={pending}
      onChange={(event) => {
        const next = event.target.value as ChecklistStatus;
        startTransition(async () => {
          const result = await setPaperStatus(matterId, id, next).catch(() => ({ success: false, message: "Could not reach the server. Please try again." }));
          if (!result.success) toast({ title: result.message, variant: "destructive" });
        });
      }}
    >
      {Object.entries(CHECKLIST_STATUS)
        .filter(([value]) => value !== "translating" || needsTranslation || status === value)
        .map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}
    </NativeSelect>
  );
}
