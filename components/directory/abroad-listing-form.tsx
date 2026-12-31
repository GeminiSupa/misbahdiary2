"use client";

import { useMemo, useState } from "react";
import Link from "@/components/i18n/link";
import { CardField, CheckGroup, Field, ListingShell, Section, Tick, type ExistingListing, type FieldErrors } from "@/components/directory/listing-shell";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { US_STATES, countryName, regionOf } from "@/lib/immigration/countries";
import { COURTS_ABROAD, CREDENTIALS, FEE_OPTIONS, MEETING_OPTIONS, SERVICES, WORLD_LANGUAGES, credentialFor } from "@/lib/immigration/licences";
import { MAX_LANGUAGES, abroadListingSchema, type AbroadListingInput } from "@/lib/validation/abroad-listing";
import { useT } from "#i18n";

type Values = Omit<AbroadListingInput, "enrolmentYear" | "consent"> & { enrolmentYear: string; consent: boolean };
type TextKey = { [K in keyof Values]: Values[K] extends string ? K : never }[keyof Values];
type ListKey = { [K in keyof Values]: Values[K] extends string[] ? K : never }[keyof Values];

/** Changing one of these takes the listing down until it is checked again (see the API route). */
const IDENTITY: TextKey[] = ["fullName", "enrolledAs", "barCouncil", "licenceRegion", "licenceNumber", "enrolmentYear", "organisation"];

export function AbroadListingForm({ country, existing, initial }: { country: string; existing: ExistingListing | null; initial: Values }) {
  const t = useT();
  const region = regionOf(country);
  const [values, setValues] = useState(initial);
  const [card, setCard] = useState<File | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const schema = useMemo(() => abroadListingSchema(country), [country]);

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };
  const text = (key: TextKey) => ({ value: values[key], onChange: (event: { target: { value: string } }) => set(key, event.target.value) });
  const list = (key: ListKey) => ({ selected: values[key], error: errors[key]?.[0], onChange: (next: string[]) => set(key, next) });
  const allowed = (options: readonly string[], key: ListKey) =>
    // Something chosen before the licence changed stays visible, so it can be unticked.
    options.filter((option) => !licence?.not?.includes(option) || values[key].includes(option));

  const licence = credentialFor(region, values.enrolledAs);
  const identityChanged = IDENTITY.some((key) => values[key].trim() !== initial[key]);
  const goesOffline = existing?.status === "approved" && (identityChanged || values.qualifications.trim() !== initial.qualifications);
  const cardKept = !identityChanged && values.licenceExpiresOn === initial.licenceExpiresOn && Boolean(existing?.licenceChecked || existing?.hasCard);
  const payload = { ...values, enrolmentYear: values.enrolmentYear.trim() ? Number(values.enrolmentYear) : undefined };

  return (
    <ListingShell existing={existing} payload={payload} schema={schema} card={card} goesOffline={goesOffline} setErrors={setErrors}>
      <Alert>
        <AlertTitle>{t("Facts only")}</AlertTitle>
        <AlertDescription>
          {t("This listing is for immigration and asylum work. Country: {0}. State facts, without praise, success rates or promises. You are responsible for the advertising rules of your bar or regulator.", [t(countryName(country))])}{" "}
          {t.rich("Do you practise in another country? <0>Change it in Settings</0>", [(children) => <Link href="/settings" className="font-medium text-primary underline">{children}</Link>])}
        </AlertDescription>
      </Alert>

      <Section title="Your licence">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name on your licence" error={errors.fullName?.[0]}>
            {(props) => <Input {...props} {...text("fullName")} autoComplete="name" />}
          </Field>
          <Field label="Licensed as" hint={licence?.limit} error={errors.enrolledAs?.[0]}>
            {(props) => (
              <NativeSelect
                {...props}
                value={values.enrolledAs}
                onChange={(event) => {
                  const bodies = credentialFor(region, event.target.value)?.bodies ?? [];
                  setValues((current) => ({ ...current, enrolledAs: event.target.value, barCouncil: bodies.length === 1 ? bodies[0] : "" }));
                  setErrors((current) => ({ ...current, enrolledAs: undefined, barCouncil: undefined }));
                }}
              >
                <option value="" disabled>{t("Choose")}</option>
                {CREDENTIALS[region].map(({ name }) => <option key={name} value={name}>{t(name)}</option>)}
              </NativeSelect>
            )}
          </Field>
          <Field label="Licensed by" hint={licence && !licence.bodies.length ? (region === "us" ? "For example: State Bar of Texas." : "For example: the bar association of your city.") : undefined} error={errors.barCouncil?.[0]}>
            {(props) => licence?.bodies.length ? (
              <NativeSelect {...props} {...text("barCouncil")}>
                <option value="" disabled>{t("Choose")}</option>
                {licence.bodies.map((body) => <option key={body} value={body}>{body}</option>)}
              </NativeSelect>
            ) : <Input {...props} {...text("barCouncil")} />}
          </Field>
          {region === "us" ? (
            <Field label={values.enrolledAs === "Attorney" ? "State of the licence" : "State where you work"} error={errors.licenceRegion?.[0]}>
              {(props) => (
                <NativeSelect {...props} {...text("licenceRegion")}>
                  <option value="">{t("Choose")}</option>
                  {US_STATES.map((state) => <option key={state}>{state}</option>)}
                </NativeSelect>
              )}
            </Field>
          ) : null}
          <Field label={licence?.numberLabel ?? "Licence number"} hint="Never shown to the public." error={errors.licenceNumber?.[0]}>
            {(props) => <Input {...props} {...text("licenceNumber")} autoComplete="off" />}
          </Field>
          <Field label="Year of your first licence" error={errors.enrolmentYear?.[0]}>
            {(props) => <Input {...props} {...text("enrolmentYear")} inputMode="numeric" maxLength={4} placeholder="2015" />}
          </Field>
          <Field label="Licence ends on (if it has an end date)" hint="We remind you 60 and 14 days before. The badge goes when the date passes." error={errors.licenceExpiresOn?.[0]}>
            {(props) => <Input {...props} {...text("licenceExpiresOn")} type="date" />}
          </Field>
          <Field label={licence?.needs === "organisation" ? "Organisation you work for" : "Law firm or organisation (optional)"} error={errors.organisation?.[0]}>
            {(props) => <Input {...props} {...text("organisation")} autoComplete="organization" />}
          </Field>
          {licence?.needs === "organisation" ? (
            <Field label="Lawyer who supervises you (optional)" error={errors.supervisedBy?.[0]}>
              {(props) => <Input {...props} {...text("supervisedBy")} />}
            </Field>
          ) : null}
          <CardField
            label={cardKept ? "Proof of licence (already received)" : "Proof of licence (needed for the badge)"}
            hint="A bar card, practising certificate or accreditation letter. JPG, PNG or PDF under 4 MB. Cover ID numbers we do not need. We delete the file after checking it."
            error={errors.card?.[0]}
            onChange={(file) => {
              setCard(file);
              setErrors((current) => ({ ...current, card: undefined }));
            }}
          />
        </div>
      </Section>

      <Section title="Your work">
        <Tick label="I am taking new clients" checked={values.acceptingCases} onChange={(value) => set("acceptingCases", value)} />
        <CheckGroup legend={t("Kinds of case")} options={allowed(SERVICES, "services")} {...list("services")} />
        <CheckGroup legend={t("Where you act for clients")} options={allowed(COURTS_ABROAD[region], "courts")} {...list("courts")} />
        <Tick label="I take clients who are in detention" checked={values.takesDetained} onChange={(value) => set("takesDetained", value)} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="City of your office" error={errors.city?.[0]}>
            {(props) => <Input {...props} {...text("city")} autoComplete="address-level2" />}
          </Field>
          <Field label="Qualifications (optional)" hint="Degrees and memberships, for example: LLM, University of London." error={errors.qualifications?.[0]}>
            {(props) => <Input {...props} {...text("qualifications")} />}
          </Field>
        </div>
        <Tick label="I take clients from anywhere in the country" checked={values.wholeCountry} onChange={(value) => set("wholeCountry", value)} />
      </Section>

      <Section title="Languages and fees">
        <CheckGroup legend={t("Languages you speak with clients")} hint={t("Up to {0}.", [MAX_LANGUAGES])} options={WORLD_LANGUAGES} {...list("languages")} />
        <Tick label="I can arrange an interpreter for other languages" checked={values.interpreter} onChange={(value) => set("interpreter", value)} />
        <CheckGroup legend={t("How clients can pay")} hint={t("Tick legal aid only if you hold a legal aid contract or approval.")} options={FEE_OPTIONS} {...list("feeOptions")} />
      </Section>

      <Section title="How clients reach you">
        <CheckGroup legend={t("How you meet clients")} options={MEETING_OPTIONS} {...list("meetingOptions")} />
        <div className="max-w-sm">
          <Field label="Phone shown to the public" hint="Use an office number, with your country code." error={errors.phone?.[0]}>
            {(props) => <Input {...props} {...text("phone")} type="tel" autoComplete="tel" placeholder={region === "us" ? "+1 212 555 0100" : region === "uk" ? "+44 20 7946 0100" : undefined} />}
          </Field>
        </div>
        <Tick label="This number is on WhatsApp" checked={values.phoneOnWhatsapp} onChange={(value) => set("phoneOnWhatsapp", value)} />
      </Section>

      <Section title="Permission">
        <label className="flex cursor-pointer items-start gap-3 text-sm">
          <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-primary" checked={values.consent} aria-invalid={Boolean(errors.consent)} onChange={(event) => set("consent", event.target.checked)} />
          <span>
            {t.rich("These details are true, my licence is active, and I agree to show them publicly, except my licence number and proof of licence. Visitors can send me messages from the listing. I can remove it at any time. See the <0>listing terms</0>.", [(children) => <Link href="/terms#lawyer-listings" target="_blank" className="font-medium text-primary underline">{children}</Link>])}
          </span>
        </label>
        {errors.consent ? <p className="text-sm text-destructive">{t(errors.consent[0])}</p> : null}
      </Section>
    </ListingShell>
  );
}
