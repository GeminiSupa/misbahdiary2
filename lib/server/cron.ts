import "server-only";
import { timingSafeEqual } from "node:crypto";

/** Scheduled jobs send CRON_SECRET. Without one set, nobody may run them. */
export function isCron(request: Request) {
  const expected = Buffer.from(`Bearer ${process.env.CRON_SECRET ?? ""}`);
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  return Boolean(process.env.CRON_SECRET) && given.length === expected.length && timingSafeEqual(given, expected);
}
