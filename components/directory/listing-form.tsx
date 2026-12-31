"use client";

import { useState } from "react";
import Link from "@/components/i18n/link";
import { CardField, CheckGroup, Field, ListingShell, Section, Tick, type ExistingListing, type FieldErrors } from "@/components/directory/listing-shell";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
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
} from "@/lib/constants/directory";
import { lawyerListingSchema } from "@/lib/validation/lawyer-listing";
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

export function ListingForm({ existing, initial }: { existing: ExistingListing | null; initial: Values }) {
  const t = useT();
  const [values, setValues] = useState(initial);
  const [card, setCard] = useState<File | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});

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

  const identityChanged = (["fullName", "enrolledAs", "barCouncil", "licenceNumber", "enrolmentYear"] as const).some(
    (key) => values[key].trim() !== initial[key],
  );
  const cardKept = !identityChanged && Boolean(existing?.licenceChecked || existing?.hasCard);
  const goesOffline =
    existing?.status === "approved" &&
    (identityChanged ||
      (["area", "qualifications", "publicOffice"] as const).some((key) => values[key].trim() !== initial[key]));

  const payload = { ...values, enrolmentYear: values.enrolmentYear.trim() ? Number(values.enrolmentYear) : undefined };

  return (
    <ListingShell existing={existing} payload={payload} schema={lawyerListingSchema} card={card} goesOffline={goesOffline} setErrors={setErrors}>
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
              <CardField
                label={cardKept ? t("Bar card (already received)") : t("Bar card (needed for the badge)")}
                hint={t("Without it your listing has no licence badge. JPG, PNG or PDF under 4 MB. Cover your CNIC number. We delete the file after checking it.")}
                error={t(errors.card?.[0])}
                onChange={(file) => {
                  setCard(file);
                  setErrors((current) => ({ ...current, card: undefined }));
                }}
              />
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
            <Tick label="This number is on WhatsApp" checked={values.phoneOnWhatsapp} onChange={(value) => set("phoneOnWhatsapp", value)} />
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
    </ListingShell>
  );
}
