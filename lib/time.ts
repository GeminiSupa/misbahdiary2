/**
 * Dates and times are shown and entered in the time zone of the firm, whatever
 * time zone the server or the visitor's device is in. Without a zone it is
 * Pakistan time. Inside the app the zone comes from getFirmPlace() or useFirmPlace().
 * A plain date (2026-12-23) belongs to no zone: format it without one.
 */
export const PAKISTAN_ZONE = "Asia/Karachi";

type DateInput = string | number | Date;

const formats = new Map<string, Intl.DateTimeFormat>();
function format(name: string, locale: string, zone: string, options: Intl.DateTimeFormatOptions) {
  const key = `${name} ${zone}`;
  let found = formats.get(key);
  if (!found) formats.set(key, (found = new Intl.DateTimeFormat(locale, { ...options, timeZone: zone })));
  return found;
}

/** 23 Dec 2026 */
export const formatDate = (value: DateInput, zone = PAKISTAN_ZONE) =>
  format("date", "en-GB", zone, { day: "2-digit", month: "short", year: "numeric" }).format(new Date(value));
/** Wed, 23 Dec */
export const formatDay = (value: DateInput, zone = PAKISTAN_ZONE) =>
  format("day", "en-GB", zone, { weekday: "short", day: "2-digit", month: "short" }).format(new Date(value));
/** Wednesday, 23 December 2026 */
export const formatLongDay = (value: DateInput, zone = PAKISTAN_ZONE) =>
  format("long", "en-GB", zone, { weekday: "long", day: "2-digit", month: "long", year: "numeric" }).format(new Date(value)).replace(/^(\w+),? /, "$1, ");
/** 9:00 AM */
export const formatTime = (value: DateInput, zone = PAKISTAN_ZONE) =>
  format("time", "en-US", zone, { hour: "numeric", minute: "2-digit", hour12: true }).format(new Date(value));
/** 23 Dec 2026, 9:00 AM */
export const formatDateTime = (value: DateInput, zone = PAKISTAN_ZONE) => `${formatDate(value, zone)}, ${formatTime(value, zone)}`;

/** Value for a datetime-local field: 2026-12-23T09:00 */
export const toZoneInput = (value: DateInput, zone: string) =>
  format("input", "sv-SE", zone, { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
    .format(new Date(value))
    .replace(" ", "T");
export const toPakistanInput = (value: DateInput) => toZoneInput(value, PAKISTAN_ZONE);

/** Calendar date in a zone: 2026-12-23. Defaults to today. */
export const zoneDate = (zone: string, value: DateInput = new Date()) => toZoneInput(value, zone).slice(0, 10);
export const pakistanDate = (value: DateInput = new Date()) => zoneDate(PAKISTAN_ZONE, value);

/** Turns what the user typed in a datetime-local field into a UTC timestamp. Null when invalid. */
export function zoneInputToIso(input: string, zone: string): string | null {
  const match = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})(:\d{2})?$/.exec(input);
  if (!match) {
    const date = new Date(input);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
  }
  const wanted = Date.parse(`${match[1]}${match[2] ?? ":00"}Z`);
  if (Number.isNaN(wanted)) return null;
  // The offset is asked twice, because it can change between the first guess and the real moment.
  const offset = (moment: number) => Date.parse(`${toZoneInput(moment, zone)}:00Z`) - Math.floor(moment / 60000) * 60000;
  const guess = wanted - offset(wanted);
  return new Date(wanted - offset(guess)).toISOString();
}
export const pakistanInputToIso = (input: string) => zoneInputToIso(input, PAKISTAN_ZONE);
