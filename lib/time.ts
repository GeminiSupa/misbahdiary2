/**
 * Dates and times are always shown and entered in Pakistan time, whatever
 * timezone the server (UTC on Netlify) or the visitor's device is in.
 * Pakistan is UTC+05:00 all year; it has no daylight saving.
 */
const TIME_ZONE = "Asia/Karachi";
const OFFSET = "+05:00";

type DateInput = string | number | Date;

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: TIME_ZONE,
  day: "2-digit",
  month: "short",
  year: "numeric",
});
const dayFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: TIME_ZONE,
  weekday: "short",
  day: "2-digit",
  month: "short",
});
const timeFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});
const inputFormat = new Intl.DateTimeFormat("sv-SE", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

/** 23 Dec 2026 */
export const formatDate = (value: DateInput) => dateFormat.format(new Date(value));
/** Wed, 23 Dec */
export const formatDay = (value: DateInput) => dayFormat.format(new Date(value));
/** 9:00 AM */
export const formatTime = (value: DateInput) => timeFormat.format(new Date(value));
/** 23 Dec 2026, 9:00 AM */
export const formatDateTime = (value: DateInput) => `${formatDate(value)}, ${formatTime(value)}`;

/** Value for a datetime-local field: 2026-12-23T09:00 */
export const toPakistanInput = (value: DateInput) => inputFormat.format(new Date(value)).replace(" ", "T");

/** Calendar date in Pakistan: 2026-12-23. Defaults to today. */
export const pakistanDate = (value: DateInput = new Date()) => toPakistanInput(value).slice(0, 10);

/** Turns what the user typed in a datetime-local field into a UTC timestamp. Null when invalid. */
export function pakistanInputToIso(input: string): string | null {
  const match = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})(:\d{2})?$/.exec(input);
  const date = new Date(match ? `${match[1]}${match[2] ?? ":00"}${OFFSET}` : input);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}
