import { z } from "zod";
import {
  MAX_COURTS,
  MAX_OTHER_CITIES,
  MAX_PRACTICE_AREAS,
  barCouncils,
  directoryCities,
  directoryCourts,
  enrolmentLevels,
  highCourts,
  languageOptions,
  practiceAreaOptions,
  topCourts,
} from "@/lib/constants/directory";

/*
 * Bar council Rule 135 allows a conventional directory listing limited to
 * qualifications and public offices, with nothing that reads as advertising.
 * These checks catch the obvious cases; a person still reviews every listing.
 */
const PROMOTIONAL =
  /\b(best|top|leading|no\.?\s*1|number\s+one|expert|experts|famous|renowned|cheapest|affordable|lowest|guarantee[ds]?|guaranteed|success(ful)?|winning|award|awards|trusted|premier|discount|free)\b|#\s*1\b|100\s*%/i;
const CONTACT_OR_LINK = /https?:|www\.|@|\.(com|pk|net|org)\b|\d{5}-?\d{7}-?\d|(\+92|\b0)[\s-]?\d{2,3}[\s-]?\d{6,8}/i;

/** Names of courts, cities and organisations: any words, but no contact details. */
export const nameText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep this under ${max} characters`)
    .refine((value) => !CONTACT_OR_LINK.test(value), "Remove links, email addresses, phone and ID numbers from this field.");

export const factualText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep this under ${max} characters`)
    .refine((value) => !PROMOTIONAL.test(value), "Bar council rules allow facts only. Remove words that praise or promote.")
    .refine((value) => !CONTACT_OR_LINK.test(value), "Remove links, email addresses, phone and ID numbers from this field.");

/** Accepts 0300 1234567, +92 300 1234567 or 051-1234567 and stores +92… */
export function normalizePakistaniPhone(input: string): string | null {
  const digits = input.replace(/[\s()-]/g, "").replace(/^(\+92|0092|92|0)/, "");
  return /^[1-9]\d{8,9}$/.test(digits) ? `+92${digits}` : null;
}

const unique = <T,>(values: T[]) => new Set(values).size === values.length;

export const lawyerListingSchema = z
  .object({
    fullName: factualText(120).refine((value) => value.length >= 2, "Enter your name as it is on your bar card"),
    enrolledAs: z.enum(enrolmentLevels, "Choose your enrolment"),
    barCouncil: z.enum(barCouncils, "Choose your bar council"),
    licenceNumber: z
      .string()
      .trim()
      .regex(/^[A-Za-z0-9][A-Za-z0-9/\-. ]{1,39}$/, "Enter the licence number from your bar card"),
    enrolmentYear: z
      .number("Enter the year you enrolled")
      .int()
      .min(1940, "Enter a valid year")
      .refine((year) => year <= new Date().getFullYear(), "The year cannot be in the future"),
    city: z.enum(directoryCities, "Choose your city"),
    otherCities: z
      .array(z.enum(directoryCities))
      .max(MAX_OTHER_CITIES, `Choose up to ${MAX_OTHER_CITIES} other cities`)
      .refine(unique),
    area: factualText(80),
    courts: z.array(z.enum(directoryCourts)).min(1, "Choose at least one court").max(MAX_COURTS, `Choose up to ${MAX_COURTS} courts`).refine(unique),
    practiceAreas: z
      .array(z.enum(practiceAreaOptions))
      .min(1, "Choose at least one practice area")
      .max(MAX_PRACTICE_AREAS, `Choose up to ${MAX_PRACTICE_AREAS} practice areas`)
      .refine(unique),
    languages: z.array(z.enum(languageOptions)).min(1, "Choose at least one language").refine(unique),
    qualifications: factualText(200),
    publicOffice: factualText(160),
    phone: z.string().refine((value) => normalizePakistaniPhone(value) !== null, "Enter a Pakistani phone number"),
    phoneOnWhatsapp: z.boolean(),
    consent: z.literal(true, "Tick this box so we can publish your listing"),
  })
  .superRefine((values, ctx) => {
    if (values.otherCities.includes(values.city)) {
      ctx.addIssue({ code: "custom", path: ["otherCities"], message: "Your main city is already included. Untick it here." });
    }
    const has = (courts: readonly string[]) => values.courts.some((court) => courts.includes(court));
    if (has(topCourts) && values.enrolledAs !== "Advocate Supreme Court") {
      ctx.addIssue({ code: "custom", path: ["courts"], message: "The Supreme Court needs Supreme Court enrolment." });
    } else if (has(highCourts) && values.enrolledAs === "Advocate") {
      ctx.addIssue({ code: "custom", path: ["courts"], message: "High courts need High Court enrolment." });
    }
  });

export type LawyerListingInput = z.infer<typeof lawyerListingSchema>;

export const MAX_CARD_BYTES = 4 * 1024 * 1024;

/** Reads the real file type from its first bytes; the browser's claim is not trusted. */
export function detectCardType(bytes: Uint8Array): { mime: string; ext: string } | null {
  const starts = (...signature: number[]) => signature.every((byte, index) => bytes[index] === byte);
  if (starts(0xff, 0xd8, 0xff)) return { mime: "image/jpeg", ext: "jpg" };
  if (starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return { mime: "image/png", ext: "png" };
  if (starts(0x25, 0x50, 0x44, 0x46, 0x2d)) return { mime: "application/pdf", ext: "pdf" };
  return null;
}
