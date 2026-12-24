"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import Link from "@/components/i18n/link";
import { useRouter } from "next/navigation";
import { Copy, ExternalLink, Loader2, Share2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { StatusPill, type Tone } from "@/components/ui/status-pill";
import { useToast } from "@/hooks/use-toast";
import {
  MAX_COURTS,
  MAX_OTHER_CITIES,
  MAX_PRACTICE_AREAS,
  barCouncils,
  directoryCities,
  enrolmentLevels,
  highCourts,
  languageOptions,
  lowerCourts,
  practiceAreaOptions,
  topCourts,
  type ListingStatus,
} from "@/lib/constants/directory";
import { MAX_CARD_BYTES, lawyerListingSchema } from "@/lib/validation/lawyer-listing";
import { useT } from "#i18n";

type Values = {
  fullName: string;
  enrolledAs: string;
  barCouncil: string;
  licenceNumber: string;
  enrolmentYear: string;
  city: string;
  otherCities: string[];
  area: string;
  courts: string[];
  practiceAreas: string[];
  languages: string[];
  qualifications: string;
  publicOffice: string;
  phone: string;
  phoneOnWhatsapp: boolean;
  consent: boolean;
};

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

type FieldErrors = Record<string, string[] | undefined>;

function Field({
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

function CheckGroup({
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

const Section = ({ title, children }: { title: string; children: ReactNode }) => {
  const t = useT();
  return (
  <section className="space-y-4 rounded-xl border border-border bg-card p-4 sm:p-5">
    <h2 className="text-base font-semibold">{t(title)}</h2>
    {children}
  </section>
);
};

export function ListingForm({ existing, initial }: { existing: ExistingListing | null; initial: Values }) {
  const t = useT();
  const router = useRouter();
  const { toast } = useToast();
  const [values, setValues] = useState(initial);
  const [card, setCard] = useState<File | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };
  const text = (key: "fullName" | "licenceNumber" | "enrolmentYear" | "area" | "qualifications" | "publicOffice" | "phone") => ({
    value: values[key],
    onChange: (event: { target: { value: string } }) => set(key, event.target.value),
  });
  const choice = (key: "enrolledAs" | "barCouncil" | "city") => ({
    value: values[key],
    onChange: (event: { target: { value: string } }) => set(key, event.target.value),
  });

  const status = existing ? STATUS[existing.status] : null;
  const suspended = existing?.status === "suspended";
  const identityChanged = (["fullName", "enrolledAs", "barCouncil", "licenceNumber", "enrolmentYear"] as const).some(
    (key) => values[key].trim() !== initial[key],
  );
  const cardKept = !identityChanged && Boolean(existing?.licenceChecked || existing?.hasCard);
  const goesOffline =
    existing?.status === "approved" &&
    (identityChanged ||
      (["area", "qualifications", "publicOffice"] as const).some((key) => values[key].trim() !== initial[key]));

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

    const payload = { ...values, enrolmentYear: values.enrolmentYear.trim() ? Number(values.enrolmentYear) : undefined };
    const parsed = lawyerListingSchema.safeParse(payload);
    const fieldErrors: FieldErrors = parsed.success ? {} : parsed.error.flatten().fieldErrors;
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
          <Alert>
            <AlertTitle>{t("Facts only")}</AlertTitle>
            <AlertDescription>
              {t("Pakistan Bar Council Rule 135 does not allow advocates to advertise for work. A directory listing should state facts such as qualifications, without praise, success rates or offers. You are responsible for following your bar council's rules.")}
            </AlertDescription>
          </Alert>

          <Section title={t("Your licence")}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t("Name on your bar card")} error={t(errors.fullName?.[0])}>
                {(props) => <Input {...props} {...text("fullName")} autoComplete="name" />}
              </Field>
              <Field label={t("Enrolled as")} error={t(errors.enrolledAs?.[0])}>
                {(props) => (
                  <NativeSelect {...props} {...choice("enrolledAs")}>
                    <option value="" disabled>{t("Choose")}</option>
                    {enrolmentLevels.map((level) => <option key={level} value={level}>{t(level)}</option>)}
                  </NativeSelect>
                )}
              </Field>
              <Field label={t("Bar council")} error={t(errors.barCouncil?.[0])}>
                {(props) => (
                  <NativeSelect {...props} {...choice("barCouncil")}>
                    <option value="" disabled>{t("Choose")}</option>
                    {barCouncils.map((council) => <option key={council} value={council}>{t(council)}</option>)}
                  </NativeSelect>
                )}
              </Field>
              <Field label={t("Licence number")} hint={t("Never shown to the public.")} error={t(errors.licenceNumber?.[0])}>
                {(props) => <Input {...props} {...text("licenceNumber")} autoComplete="off" />}
              </Field>
              <Field label={t("Year of enrolment")} error={t(errors.enrolmentYear?.[0])}>
                {(props) => <Input {...props} {...text("enrolmentYear")} inputMode="numeric" maxLength={4} placeholder="2015" />}
              </Field>
              <Field
                label={cardKept ? t("Bar card (already received)") : t("Bar card (needed for the badge)")}
                hint={t("Without it your listing has no licence badge. JPG, PNG or PDF under 4 MB. Cover your CNIC number. We delete the file after checking it.")}
                error={t(errors.card?.[0])}
              >
                {(props) => (
                  <Input
                    {...props}
                    type="file"
                    accept="image/jpeg,image/png,application/pdf"
                    className="pt-2.5 sm:pt-1.5"
                    onChange={(event) => {
                      setCard(event.target.files?.[0] ?? null);
                      setErrors((current) => ({ ...current, card: undefined }));
                    }}
                  />
                )}
              </Field>
            </div>
          </Section>

          <Section title={t("Where you practise")}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t("Main city")} error={t(errors.city?.[0])}>
                {(props) => (
                  <NativeSelect {...props} {...choice("city")}>
                    <option value="" disabled>{t("Choose")}</option>
                    {directoryCities.map((city) => <option key={city}>{t(city)}</option>)}
                  </NativeSelect>
                )}
              </Field>
              <Field label={t("Area (optional)")} hint={t("For example: Blue Area, or Mall Road. Not your home address.")} error={t(errors.area?.[0])}>
                {(props) => <Input {...props} {...text("area")} />}
              </Field>
            </div>
            <CheckGroup
              legend={t("Other cities where you practise (optional)")}
              hint={t("Up to {0}. Clients searching in these cities will find you too.", [MAX_OTHER_CITIES])}
              error={t(errors.otherCities?.[0])}
              options={directoryCities.filter((city) => city !== values.city || values.otherCities.includes(city))}
              selected={values.otherCities}
              onChange={(next) => set("otherCities", next)}
            />
            <CheckGroup
              legend={t("Courts")}
              hint={t("Up to {0}. High courts and the Supreme Court need that enrolment.", [MAX_COURTS])}
              error={t(errors.courts?.[0])}
              options={[
                ...lowerCourts,
                ...(values.enrolledAs === "Advocate" ? [] : highCourts),
                ...(values.enrolledAs === "Advocate Supreme Court" ? topCourts : []),
                // Keep earlier picks visible after a lower enrolment is chosen, so they can be unticked.
                ...values.courts.filter(
                  (court) =>
                    (values.enrolledAs === "Advocate" && (highCourts as readonly string[]).includes(court)) ||
                    (values.enrolledAs !== "Advocate Supreme Court" && (topCourts as readonly string[]).includes(court)),
                ),
              ]}
              selected={values.courts}
              onChange={(next) => set("courts", next)}
            />
          </Section>

          <Section title={t("Your work")}>
            <CheckGroup
              legend={t("Practice areas")}
              hint={t("Up to {0}.", [MAX_PRACTICE_AREAS])}
              error={t(errors.practiceAreas?.[0])}
              options={practiceAreaOptions}
              selected={values.practiceAreas}
              onChange={(next) => set("practiceAreas", next)}
            />
            <CheckGroup
              legend={t("Languages")}
              error={t(errors.languages?.[0])}
              options={languageOptions}
              selected={values.languages}
              onChange={(next) => set("languages", next)}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t("Qualifications (optional)")} hint={t("For example: LLB, University of the Punjab.")} error={t(errors.qualifications?.[0])}>
                {(props) => <Input {...props} {...text("qualifications")} />}
              </Field>
              <Field label={t("Public office you hold now (optional)")} error={t(errors.publicOffice?.[0])}>
                {(props) => <Input {...props} {...text("publicOffice")} />}
              </Field>
            </div>
          </Section>

          <Section title={t("How clients reach you")}>
            <div className="max-w-sm">
              <Field label={t("Phone shown to the public")} hint={t("Use an office number if you have one.")} error={t(errors.phone?.[0])}>
                {(props) => <Input {...props} {...text("phone")} type="tel" autoComplete="tel" placeholder="0300 1234567" />}
              </Field>
            </div>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
              <input
                type="checkbox"
                className="h-5 w-5 shrink-0 accent-primary"
                checked={values.phoneOnWhatsapp}
                onChange={(event) => set("phoneOnWhatsapp", event.target.checked)}
              />
              {t("This number is on WhatsApp")}
            </label>
          </Section>

          <Section title={t("Permission")}>
            <label className="flex cursor-pointer items-start gap-3 text-sm">
              <input
                type="checkbox"
                className="mt-0.5 h-5 w-5 shrink-0 accent-primary"
                checked={values.consent}
                aria-invalid={Boolean(errors.consent)}
                onChange={(event) => set("consent", event.target.checked)}
              />
              <span>
                {t.rich("These details are true, and I agree to show them publicly, except my licence number and bar card. Visitors can send me messages from the listing. I can remove it at any time. See the <0>listing terms</0>.", [(children) => <Link href="/terms#lawyer-listings" target="_blank" className="font-medium text-primary underline">{children}</Link>])}
              </span>
            </label>
            {errors.consent ? <p className="text-sm text-destructive">{t(errors.consent[0])}</p> : null}
          </Section>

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
