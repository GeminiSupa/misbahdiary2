import { PAKISTAN_ZONE, zoneDate, zoneInputToIso } from "@/lib/time";

export function getPakistanDateParts(date = new Date(), zone = PAKISTAN_ZONE) {
  const [year, month, day] = zoneDate(zone, date).split("-").map(Number);
  return { year, month, day };
}

/** The first moment of a calendar day (month 1 to 12; day may run over) in the zone. */
const dayStart = (year: number, month: number, day: number, zone: string) =>
  new Date(zoneInputToIso(`${new Date(Date.UTC(year, month - 1, day)).toISOString().slice(0, 10)}T00:00`, zone)!);

export function getPakistanDashboardDates(now = new Date(), zone = PAKISTAN_ZONE) {
  const { year, month, day } = getPakistanDateParts(now, zone);
  const daysSinceMonday = (new Date(Date.UTC(year, month - 1, day)).getUTCDay() + 6) % 7;
  const monday = day - daysSinceMonday;
  const before = (date: Date) => new Date(date.getTime() - 1);

  const weekStart = dayStart(year, month, monday, zone);
  const weekEnd = before(dayStart(year, month, monday + 7, zone));
  const shortDate = new Intl.DateTimeFormat("en-PK", { timeZone: zone, month: "short", day: "numeric" });

  return {
    startOfDay: dayStart(year, month, day, zone),
    endOfDay: before(dayStart(year, month, day + 1, zone)),
    weekStart,
    weekEnd,
    monthStart: dayStart(year, month, 1, zone),
    monthEnd: before(dayStart(year, month + 1, 1, zone)),
    weekLabel: `${shortDate.format(weekStart)} – ${shortDate.format(weekEnd)}`,
    monthName: new Intl.DateTimeFormat("en-PK", { timeZone: zone, month: "long" }).format(now),
  };
}
