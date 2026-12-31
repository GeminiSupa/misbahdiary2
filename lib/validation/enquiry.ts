import { z } from "zod";
import { ABROAD } from "@/lib/immigration/countries";
import { isDay } from "@/lib/immigration/deadlines";
import { SERVICES, WORLD_LANGUAGES } from "@/lib/immigration/licences";
import { normalizePakistaniPhone } from "@/lib/validation/lawyer-listing";

export const MAX_MESSAGE = 2000;

/** Any country's number, stored as +447700900123. A number without a country code is read as Pakistani. */
export function normalizePhone(input: string): string | null {
  const compact = input.replace(/[\s().-]/g, "").replace(/^00/, "+");
  if (!compact.startsWith("+")) return normalizePakistaniPhone(compact);
  return /^\+[1-9]\d{7,14}$/.test(compact) ? compact : null;
}

export const messageSchema = z
  .string()
  .trim()
  .min(1, "Write a message")
  .max(MAX_MESSAGE, `Keep the message under ${MAX_MESSAGE} characters`);

/** What an immigration lawyer needs to know first. Every answer is optional and only the lawyer sees it. */
export const KEY_DATES = ["Decision or refusal letter", "Court hearing", "Asylum interview", "Last day to appeal", "Arrival in the country", "Permission to stay ends"] as const;
const choice = (options: readonly string[]) => z.string().refine((value) => !value || options.includes(value), "Choose from the list").default("");
const intakeFields = {
  need: choice(SERVICES),
  caseCountry: choice(ABROAD.map((country) => country.code)),
  language: choice(WORLD_LANGUAGES),
  detained: z.enum(["", "yes"]).default(""),
  keyDateKind: choice(KEY_DATES),
  keyDate: z.string().refine((value) => !value || isDay(value), "Enter a valid date").default(""),
  safeContact: z.string().trim().max(200, "Keep this under 200 characters").default(""),
};

export const enquirySchema = z
  .object({
    slug: z.string().max(100),
    name: z.string().trim().min(2, "Enter your name").max(100, "Name is too long"),
    email: z.union([z.literal(""), z.email("Enter a valid email address").max(254)]),
    phone: z
      .string()
      .trim()
      .max(30)
      .refine((value) => !value || normalizePhone(value) !== null, "Start with your country code, such as +44 or +971"),
    location: z.string().trim().max(100, "Keep this under 100 characters"),
    ...intakeFields,
    message: messageSchema.refine((value) => value.length >= 10, "Say a little more about what you need"),
    /** Hidden field that only bots fill in. */
    website: z.string().max(200).optional(),
    turnstileToken: z.string().max(2048).nullish(),
  })
  .refine((value) => value.email || value.phone, { path: ["email"], message: "Enter an email address or a phone number" });

export type EnquiryInput = z.input<typeof enquirySchema>;
