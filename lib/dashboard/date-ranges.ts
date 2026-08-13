const PAKISTAN_TIME_ZONE = "Asia/Karachi";
const PAKISTAN_UTC_OFFSET_MS = 5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export type PakistanDateParts = {
  year: number;
  month: number;
  day: number;
};

export function getPakistanDateParts(date = new Date()): PakistanDateParts {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: PAKISTAN_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const value = (type: "year" | "month" | "day") =>
    Number(parts.find((part) => part.type === type)?.value);

  return { year: value("year"), month: value("month"), day: value("day") };
}

export function getPakistanDashboardDates(now = new Date()) {
  const { year, month, day } = getPakistanDateParts(now);
  const localDateAsUtc = Date.UTC(year, month - 1, day);
  const dayOfWeek = new Date(localDateAsUtc).getUTCDay();
  const daysSinceMonday = (dayOfWeek + 6) % 7;

  const startOfDay = new Date(localDateAsUtc - PAKISTAN_UTC_OFFSET_MS);
  const endOfDay = new Date(startOfDay.getTime() + DAY_MS - 1);
  const weekStart = new Date(startOfDay.getTime() - daysSinceMonday * DAY_MS);
  const weekEnd = new Date(weekStart.getTime() + 7 * DAY_MS - 1);
  const monthStart = new Date(Date.UTC(year, month - 1, 1) - PAKISTAN_UTC_OFFSET_MS);
  const monthEnd = new Date(Date.UTC(year, month, 1) - PAKISTAN_UTC_OFFSET_MS - 1);

  const shortDate = new Intl.DateTimeFormat("en-PK", {
    timeZone: PAKISTAN_TIME_ZONE,
    month: "short",
    day: "numeric",
  });
  const monthName = new Intl.DateTimeFormat("en-PK", {
    timeZone: PAKISTAN_TIME_ZONE,
    month: "long",
  }).format(now);

  return {
    startOfDay,
    endOfDay,
    weekStart,
    weekEnd,
    monthStart,
    monthEnd,
    weekLabel: `${shortDate.format(weekStart)} – ${shortDate.format(weekEnd)}`,
    monthName,
  };
}
