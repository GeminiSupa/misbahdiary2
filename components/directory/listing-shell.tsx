"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import Link from "@/components/i18n/link";
import { useRouter } from "next/navigation";
import { Copy, ExternalLink, Loader2, Share2 } from "lucide-react";
import type { ZodType } from "zod";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StatusPill, type Tone } from "@/components/ui/status-pill";
import { useToast } from "@/hooks/use-toast";
import type { ListingStatus } from "@/lib/constants/directory";
import { MAX_CARD_BYTES } from "@/lib/validation/lawyer-listing";
import { useT } from "#i18n";

export type ExistingListing = {
  url: string;
  status: ListingStatus;
  reviewNote: string | null;
  licenceChecked: boolean;
  hasCard: boolean;
};

const STATUS: Record<ListingStatus, { label: string; tone: Tone; text: string }> = {
  pending: { label: "Being checked", tone: "warning", text: "We are reading your listing. It is not public yet." },
  approved: { label: "Live", tone: "success", text: "People can find you in the directory." },
  changes_requested: { label: "Changes needed", tone: "danger", text: "Please correct the listing and send it again." },
  suspended: { label: "Suspended", tone: "danger", text: "Your listing is hidden and cannot be edited. Please contact us." },
};

export type FieldErrors = Record<string, string[] | undefined>;

export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: (props: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => ReactNode;
}) {
  const t = useT();
  const id = useId();
  const noteId = `${id}-note`;
  return (
    <div className="min-w-0 space-y-1.5">
      <Label htmlFor={id}>{t(label)}</Label>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": error || hint ? noteId : undefined })}
      {error || hint ? (<p id={noteId} className={error ? "text-sm text-destructive" : "text-sm text-muted-foreground"}>
          {t.msg(error) ?? t(hint)}
        </p>) : null}
    </div>
  );
}

export function CheckGroup({
  legend,
  hint,
  error,
  options,
  selected,
  onChange,
}: {
  legend: string;
  hint?: string;
  error?: string;
  options: readonly string[];
  selected: string[];
  onChange: (next: string[]) => void;
}) {
  const t = useT();
  return (
    <fieldset className="min-w-0" aria-invalid={Boolean(error)}>
      <legend className="text-sm font-medium">{legend}</legend>
      {error || hint ? (<p className={error ? "mt-1 text-sm text-destructive" : "mt-1 text-sm text-muted-foreground"}>{t.msg(error) ?? t(hint)}</p>) : null}
      <div className="mt-2 grid gap-x-4 sm:grid-cols-2 lg:grid-cols-3">
        {options.map((option) => (
          <label key={option} className="flex min-h-11 cursor-pointer items-center gap-3 text-sm sm:min-h-9">
            <input
              type="checkbox"
              className="h-5 w-5 shrink-0 accent-primary sm:h-4 sm:w-4"
              checked={selected.includes(option)}
              onChange={(event) =>
                onChange(event.target.checked ? [...selected, option] : selected.filter((item) => item !== option))
              }
            />
            {t(option)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export const Section = ({ title, children }: { title: string; children: ReactNode }) => {
  const t = useT();
  return (
  <section className="space-y-4 rounded-xl border border-border bg-card p-4 sm:p-5">
    <h2 className="text-base font-semibold">{t(title)}</h2>
    {children}
  </section>
);
};


/** The proof of the licence. */
export function CardField({ label, hint, error, onChange }: { label: string; hint: string; error?: string; onChange: (file: File | null) => void }) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(props) => (
        <Input {...props} type="file" accept="image/jpeg,image/png,application/pdf" className="pt-2.5 sm:pt-1.5" onChange={(event) => onChange(event.target.files?.[0] ?? null)} />
      )}
    </Field>
  );
}

export const Tick = ({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) => {
  const t = useT();
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
      <input type="checkbox" className="h-5 w-5 shrink-0 accent-primary" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      {t(label)}
    </label>
  );
};

/** The state of a listing, and everything a listing form does: checking, sending, removing. */
export function ListingShell({ existing, payload, schema, card, goesOffline, setErrors, children }: {
  existing: ExistingListing | null;
  payload: unknown;
  schema: ZodType;
  card: File | null;
  goesOffline: boolean;
  setErrors: (errors: FieldErrors) => void;
  children: ReactNode;
}) {
  const t = useT();
  const router = useRouter();
  const { toast } = useToast();
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const status = existing ? STATUS[existing.status] : null;
  const suspended = existing?.status === "suspended";

  function showErrors(message: string, fieldErrors: FieldErrors = {}) {
    setErrors(fieldErrors);
    setFormError(message);
    // Wait for the messages to render, then take the lawyer to the first one.
    requestAnimationFrame(() =>
      document.querySelector("form [aria-invalid=true], [data-form-error]")?.scrollIntoView({ block: "center" }),
    );
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setFormError(null);

    const parsed = schema.safeParse(payload);
    const fieldErrors: FieldErrors = parsed.success ? {} : (parsed.error.flatten().fieldErrors as FieldErrors);
    if (card && card.size > MAX_CARD_BYTES) fieldErrors.card = ["The file must be under 4 MB."];
    if (Object.keys(fieldErrors).length > 0) {
      showErrors("Please check the highlighted fields.", fieldErrors);
      return;
    }

    setBusy(true);
    const body = new FormData();
    body.set("values", JSON.stringify(payload));
    if (card) body.set("card", card);
    try {
      const response = await fetch("/api/lawyer/listing", { method: "POST", body });
      const result = await response.json();
      if (!result.success) {
        showErrors(result.message, result.fieldErrors);
        return;
      }
      toast({
        title: result.status === "approved" ? "Listing updated" : "Sent for checking",
        description:
          result.status !== "approved"
            ? "We will notify you when it is checked."
            : card
              ? "Your changes are live. We will notify you when your bar card is checked."
              : "Your changes are live.",
        variant: "success",
      });
      router.refresh();
      window.scrollTo({ top: 0 });
    } catch {
      showErrors("Could not reach the server. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    setFormError(null);
    try {
      const response = await fetch("/api/lawyer/listing", { method: "DELETE" });
      const result = await response.json();
      if (!result.success) {
        showErrors(result.message);
        return;
      }
      toast({ title: "Listing removed", variant: "success" });
      router.refresh();
    } catch {
      showErrors("Could not reach the server. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(existing!.url);
      toast({ title: "Link copied", variant: "success" });
    } catch {
      toast({ title: "Could not copy", description: existing!.url });
    }
  }

  return (
    <div className="space-y-4">
      {existing && status ? (<section className="space-y-3 rounded-xl border border-border bg-card p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-3">
            <StatusPill tone={status.tone}>{t(status.label)}</StatusPill>
            <p className="text-sm text-muted-foreground">{t(status.text)}</p>
          </div>
          {existing.status === "approved" && !existing.licenceChecked ? (<p className="text-sm">
              {existing.hasCard ? t("We are checking your bar card. The badge appears after that.") : t("Your listing has no licence badge. Add your bar card below to get one.")}
            </p>) : null}
          {existing.reviewNote ? (<p className="rounded-lg bg-muted p-3 text-sm">
              <span className="font-semibold">{t("Note from us:")}</span> {existing.reviewNote}
            </p>) : null}
          {existing.status === "approved" ? (<div className="flex flex-col gap-2 sm:flex-row">
              <Button asChild variant="outline">
                <Link href={new URL(existing.url).pathname} target="_blank">
                  <ExternalLink className="h-4 w-4" />{" "}{t("View listing")}
                </Link>
              </Button>
              <Button type="button" variant="outline" onClick={copyLink}>
                <Copy className="h-4 w-4" />{" "}{t("Copy link")}
              </Button>
              <Button asChild variant="outline">
                <a href={`https://wa.me/?text=${encodeURIComponent(existing.url)}`} target="_blank" rel="noopener noreferrer">
                  <Share2 className="h-4 w-4" />{" "}{t("Share on WhatsApp")}
                </a>
              </Button>
            </div>) : null}
          {suspended ? (<Button asChild variant="outline">
              <Link href="/contact">{t("Contact us")}</Link>
            </Button>) : null}
        </section>) : null}

      {suspended ? null : (<form onSubmit={submit} noValidate className="space-y-4">
          {children}
          {goesOffline ? (<Alert>
              <AlertTitle>{t("Your listing will go offline for a while")}</AlertTitle>
              <AlertDescription>{t("We need to check these changes before the listing is public again.")}</AlertDescription>
            </Alert>) : null}
          {formError ? (<Alert variant="destructive" data-form-error>
              <AlertDescription>{t.msg(formError)}</AlertDescription>
            </Alert>) : null}

          <div className="flex flex-col gap-2 sm:flex-row sm:justify-between">
            <Button type="submit" disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {existing?.status === "approved" && !goesOffline ? t("Save changes") : t("Send for checking")}
            </Button>
            {existing ? (<Button type="button" variant="ghost" className="text-destructive" disabled={busy} onClick={() => setConfirmRemove(true)}>
                {t("Remove listing")}
              </Button>) : null}
          </div>
        </form>)}

      <ConfirmDialog
        open={confirmRemove}
        onOpenChange={setConfirmRemove}
        onConfirm={remove}
        title={t("Remove your listing?")}
        description={t("It disappears from the directory straight away and its details are deleted. Your diary and cases are not affected. To be listed again you will need to send your bar card again.")}
        confirmText={t("Remove listing")}
        variant="destructive"
      />
    </div>
  );
}
