import { z } from "zod";

/** Longer than this is almost always a timer someone forgot to stop. */
export const FORGOTTEN_TIMER_MINUTES = 12 * 60;
const MAX_MINUTES = 24 * 60;

export const timeEntrySchema = z
  .object({
    matterId: z.uuid(),
    date: z.iso.date("Choose a date"),
    minutes: z.number({ error: "Enter the time" }).int("Use whole minutes").min(1, "Enter the time").max(MAX_MINUTES, "One entry can be 24 hours at most"),
    description: z.string().trim().max(300, "Keep this under 300 characters"),
    billable: z.boolean(),
    /** PKR an hour. Null when not known yet; the entry then cannot go on an invoice. */
    rate: z.number({ error: "Enter a number" }).min(0, "The rate cannot be negative").max(1_000_000, "This rate is too high").nullable(),
  });

export type TimeEntryInput = z.input<typeof timeEntrySchema>;

/** Whole rupees for the time worked, as shown on the invoice. */
export const timeAmount = (minutes: number, rate: number | null) =>
  rate === null ? null : Math.round((minutes * rate) / 60);

/** 1 h 30 min */
export function formatMinutes(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours ? `${hours} h` : "", rest || !hours ? `${rest} min` : ""].filter(Boolean).join(" ");
}
