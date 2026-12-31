import { z } from "zod";
import { US_STATES, regionOf } from "@/lib/immigration/countries";
import { COURTS_ABROAD, FEE_OPTIONS, MEETING_OPTIONS, SERVICES, WORLD_LANGUAGES, credentialFor } from "@/lib/immigration/licences";
import { isDay } from "@/lib/immigration/deadlines";
import { normalizePhone } from "@/lib/validation/enquiry";
import { factualText, nameText } from "@/lib/validation/lawyer-listing";

export const MAX_LANGUAGES = 8;
const unique = <T,>(values: T[]) => new Set(values).size === values.length;
const listOf = (options: readonly string[], message?: string) =>
  z.array(z.string().refine((value) => options.includes(value))).refine((values) => !message || values.length > 0, message).refine(unique);

/** A listing of an immigration lawyer licensed outside Pakistan. The country comes from the firm, not the form. */
export function abroadListingSchema(country: string) {
  const region = regionOf(country);
  return z
    .object({
      fullName: factualText(120).refine((value) => value.length >= 2, "Enter your name as it is on your licence"),
      enrolledAs: z.string().refine((value) => Boolean(credentialFor(region, value)), "Choose your licence"),
      barCouncil: nameText(120).refine((value) => value.length >= 2, "Name the bar or authority that licensed you"),
      licenceRegion: z.string(),
      licenceNumber: z.string().trim().regex(/^[A-Za-z0-9][A-Za-z0-9/\-. ]{1,39}$/, "Enter your licence or registration number"),
      enrolmentYear: z
        .number("Enter the year of your first licence")
        .int()
        .min(1940, "Enter a valid year")
        .refine((year) => year <= new Date().getFullYear(), "The year cannot be in the future"),
      licenceExpiresOn: z
        .string()
        .refine((value) => !value || isDay(value), "Enter a valid date")
        .refine((value) => !value || value >= new Date().toISOString().slice(0, 10), "This date has passed. Enter the date of your new licence."),
      organisation: nameText(160),
      supervisedBy: nameText(120),
      city: nameText(80).refine((value) => value.length >= 2, "Enter your city"),
      wholeCountry: z.boolean(),
      services: listOf(SERVICES, "Choose at least one kind of case"),
      courts: listOf(COURTS_ABROAD[region], "Choose at least one place"),
      languages: listOf(WORLD_LANGUAGES, "Choose at least one language").refine((values) => values.length <= MAX_LANGUAGES, `Choose up to ${MAX_LANGUAGES} languages`),
      interpreter: z.boolean(),
      feeOptions: listOf(FEE_OPTIONS, "Say how you charge"),
      meetingOptions: listOf(MEETING_OPTIONS, "Choose at least one way to meet"),
      takesDetained: z.boolean(),
      acceptingCases: z.boolean(),
      qualifications: factualText(200),
      phone: z
        .string()
        .refine((value) => value.trim().startsWith("+") && normalizePhone(value) !== null, "Start with your country code, such as +1 or +44"),
      phoneOnWhatsapp: z.boolean(),
      consent: z.literal(true, "Tick this box so we can publish your listing"),
    })
    .superRefine((values, ctx) => {
      const issue = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
      const licence = credentialFor(region, values.enrolledAs);
      if (!licence) return;
      if (licence.bodies.length && !licence.bodies.includes(values.barCouncil)) issue("barCouncil", "Choose who licensed you");
      if (region === "us" && values.enrolledAs === "Attorney" && !(US_STATES as readonly string[]).includes(values.licenceRegion)) issue("licenceRegion", "Choose the state of your licence");
      if (licence.needs === "organisation" && values.organisation.length < 2) issue("organisation", "This licence works only through an organisation. Enter its name.");
      const beyond = (chosen: string[]) => chosen.some((item) => licence.not?.includes(item));
      if (beyond(values.services)) issue("services", "Your licence does not cover all of these. Untick the ones it does not allow.");
      if (beyond(values.courts)) issue("courts", "Your licence does not cover all of these. Untick the ones it does not allow.");
    });
}

export type AbroadListingInput = z.infer<ReturnType<typeof abroadListingSchema>>;
