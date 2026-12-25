"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteFirms } from "@/app/[locale]/(app)/admin/account-actions";
import { setFirmsPlan } from "@/app/[locale]/(app)/admin/plan-actions";
import { BulkBar, PickBox } from "@/components/admin/bulk-bar";
import { DeleteDialog } from "@/components/admin/delete-dialog";
import { FirmPills } from "@/components/admin/parts";
import Link from "@/components/i18n/link";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { useToast } from "@/hooks/use-toast";
import { formatDate } from "@/lib/time";
import { useT } from "#i18n";

export type FirmRow = {
  id: string; name: string; owner_name: string | null; owner_email: string | null; contact_email: string | null; created_at: string;
  users: number; max_users: number; cases: number; clients: number; last_seen: string | null; storage: string;
  plan_id: string; plan_name: string; paused: boolean; payment_due: boolean; full: boolean; quiet: boolean;
};

const SORTS: Record<string, (a: FirmRow, b: FirmRow) => number> = {
  new: (a, b) => b.created_at.localeCompare(a.created_at),
  seen: (a, b) => (b.last_seen ?? "").localeCompare(a.last_seen ?? ""),
  users: (a, b) => b.users - a.users,
  cases: (a, b) => b.cases - a.cases,
};

export function FirmList({ firms, plans, initialShow }: { firms: FirmRow[]; plans: { id: string; name: string }[]; initialShow: string }) {
  const t = useT();
  const router = useRouter();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [show, setShow] = useState(initialShow);
  const [sort, setSort] = useState("new");
  const [picked, setPicked] = useState<string[]>([]);
  const [deleting, setDeleting] = useState(false);
  const [newPlan, setNewPlan] = useState("");
  const [pending, startTransition] = useTransition();

  const needle = search.trim().toLowerCase();
  const shown = firms
    .filter((firm) => show === "all" || firm.plan_id === show || (["paused", "payment_due", "full", "quiet"].includes(show) && firm[show as "paused"]))
    .filter((firm) => !needle || [firm.name, firm.owner_name, firm.owner_email, firm.contact_email].some((value) => value?.toLowerCase().includes(needle)))
    .sort(SORTS[sort]);
  // Only what is on screen can be acted on, so a hidden firm is never deleted by surprise.
  const chosen = shown.filter((firm) => picked.includes(firm.id));
  const ids = chosen.map((firm) => firm.id);

  const changePlan = (planId: string) =>
    startTransition(async () => {
      const result = await setFirmsPlan(ids, planId);
      toast({ title: result.success ? "Plan changed" : "Could not change the plan", description: result.message, variant: result.success ? "success" : "destructive" });
      if (result.success) setPicked([]);
    });

  return (
    <div className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-3">
        <Input type="search" aria-label={t("Search firms")} placeholder={t("Search firm, owner or email")} value={search} onChange={(event) => setSearch(event.target.value)} />
        <NativeSelect aria-label={t("Show")} value={show} onChange={(event) => setShow(event.target.value)}>
          <option value="all">{t("All firms")}</option>
          <option value="payment_due">{t("Payment due")}</option>
          <option value="full">{t("At its limit")}</option>
          <option value="quiet">{t("Not active for 30 days")}</option>
          <option value="paused">{t("Paused")}</option>
          <optgroup label={t("Plan")}>{plans.map((plan) => <option key={plan.id} value={plan.id}>{t(plan.name)}</option>)}</optgroup>
        </NativeSelect>
        <NativeSelect aria-label={t("Sort by")} value={sort} onChange={(event) => setSort(event.target.value)}>
          <option value="new">{t("Newest first")}</option>
          <option value="seen">{t("Used most recently")}</option>
          <option value="users">{t("Most users")}</option>
          <option value="cases">{t("Most cases")}</option>
        </NativeSelect>
      </div>
      {shown.length === 0 ? <p className="py-6 text-muted-foreground">{t("No firm matches this.")}</p> : (
        <div className="rounded-xl border border-border bg-card">
          <div className="flex items-center gap-3 border-b border-border px-4 py-3 text-sm text-muted-foreground">
            <PickBox label={t("Select all")} checked={chosen.length === shown.length} onChange={(on) => setPicked(on ? shown.map((firm) => firm.id) : [])} />
            {t("{0} of {1} firms", [shown.length, firms.length])}
          </div>
          <ul className="divide-y divide-border">
            {shown.map((firm) => (
              <li key={firm.id} className="flex items-start gap-3 p-4">
                <PickBox label={t("Select {0}", [firm.name])} checked={picked.includes(firm.id)} onChange={(on) => setPicked(on ? [...picked, firm.id] : picked.filter((id) => id !== firm.id))} />
                <div className="min-w-0 flex-1 lg:flex lg:items-center lg:justify-between lg:gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/admin/firms/${firm.id}`} className="font-semibold underline-offset-4 hover:underline">{firm.name}</Link>
                      <FirmPills firm={firm} />
                    </div>
                    <p className="break-words text-sm text-muted-foreground">{firm.owner_name || t("No owner")}{firm.owner_email ? ` · ${firm.owner_email}` : ""}</p>
                  </div>
                  <p className="shrink-0 text-sm text-muted-foreground lg:text-end">
                    {firm.max_users ? t("{0} of {1} users", [firm.users, firm.max_users]) : t("Users: {0}", [firm.users])} · {t("Cases: {0}", [firm.cases])} · {t("Clients: {0}", [firm.clients])} · {firm.storage}
                    <span className="block">{firm.last_seen ? t("Last used {0}", [t.date(formatDate(firm.last_seen))]) : t("Never used")} · {t("Joined {0}", [t.date(formatDate(firm.created_at))])}</span>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
      <BulkBar count={ids.length} onClear={() => setPicked([])}>
        <NativeSelect aria-label={t("Change plan")} className="w-44" disabled={pending} value="" onChange={(event) => setNewPlan(event.target.value)}>
          <option value="" disabled>{t("Change plan")}</option>
          {plans.map((plan) => <option key={plan.id} value={plan.id}>{t(plan.name)}</option>)}
        </NativeSelect>
        <Button type="button" variant="destructive" size="sm" onClick={() => setDeleting(true)}>{t("Delete")}</Button>
      </BulkBar>
      <ConfirmDialog
        open={Boolean(newPlan)} onOpenChange={(open) => !open && setNewPlan("")} onConfirm={() => changePlan(newPlan)}
        title={t("Move {0} firms to the plan {1}?", [ids.length, t(plans.find((plan) => plan.id === newPlan)?.name)])}
        description="Their limits and features change at once. Nothing they already have is deleted."
        confirmText="Change plan"
      />
      {deleting ? (
        <DeleteDialog
          title={t("Delete {0} firms?", [ids.length])}
          description={`${t("This deletes all their cases, clients, invoices, files and messages, and the logins of their teams and portal clients. It cannot be undone.")} ${chosen.map((firm) => firm.name).join(t(", "))}`}
          phrase={`DELETE ${ids.length}`}
          onClose={() => setDeleting(false)}
          onDelete={async (typed) => {
            const result = await deleteFirms(ids, typed);
            router.refresh();
            if (result.success) {
              setDeleting(false);
              setPicked([]);
              toast({ title: "Firms deleted", description: result.message, variant: "success" });
            }
            return result;
          }}
        />
      ) : null}
    </div>
  );
}
