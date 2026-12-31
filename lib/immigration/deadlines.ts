import { countryByCode } from "@/lib/immigration/countries";

/**
 * Time limits a lawyer can count from one date. The result is a suggestion the lawyer
 * confirms. Where the law gives a range or is being argued about, the EARLIER date is
 * used. Weekends and holidays are never added, although some rules allow it.
 * Read at the source on 2026-12-31. Check them again when the law changes.
 */
export type DeadlineRule = {
  key: string;
  title: string;
  /** The day it is counted from. */
  from: string;
  add: { days?: number; months?: number; years?: number; workingDays?: number };
  /** Shown before the lawyer saves it, and kept with the deadline. */
  note: string;
  source: string;
  sourceName: string;
  /** The law is unclear or leaves a range, so the lawyer must check it. */
  check?: true;
};

const US: readonly DeadlineRule[] = [
  {
    key: "us_i589", title: "File Form I-589 (one-year limit)", from: "Last arrival in the USA", add: { years: 1, days: -1 },
    note: "One year from the last arrival. This is the day before, to be safe. Changed or extraordinary circumstances can excuse a late claim.",
    source: "https://www.law.cornell.edu/cfr/text/8/1208.4", sourceName: "8 CFR 1208.4(a)",
  },
  {
    key: "us_bia", title: "Appeal to the Board of Immigration Appeals (EOIR-26)", from: "Decision spoken in court, or written decision sent", add: { days: 10 }, check: true,
    note: "A rule in force from 17 December 2026 shortened 30 days to 10 for most cases. A court is reported to have paused it, so 30 days may still apply. Use 10 days unless you have checked. The Board must receive it by this day.",
    source: "https://immpolicytracking.org/policies/eoir-and-doj-issue-final-rule-changing-bia-administrative-appellate-review-regulations/", sourceName: "Immigration Policy Tracking Project",
  },
  {
    key: "us_petition", title: "Petition for review in the federal court of appeals", from: "Final order of removal", add: { days: 30 },
    note: "30 days after the final order. A motion to reopen does not stop this time.",
    source: "https://www.law.cornell.edu/uscode/text/8/1252", sourceName: "8 U.S.C. 1252(b)(1)",
  },
  {
    key: "us_reconsider", title: "Motion to reconsider", from: "Final order of removal", add: { days: 30 },
    note: "30 days after the final order. One motion only.", source: "https://www.law.cornell.edu/cfr/text/8/1003.23", sourceName: "8 CFR 1003.23(b)(1)",
  },
  {
    key: "us_reopen", title: "Motion to reopen", from: "Final order of removal", add: { days: 90 },
    note: "90 days after the final order. One motion only. There is no limit for asylum when conditions in the home country have changed.",
    source: "https://www.law.cornell.edu/cfr/text/8/1003.23", sourceName: "8 CFR 1003.23(b)(1)",
  },
  {
    key: "us_absentia", title: "Motion to reopen an order made in the client's absence", from: "Order of removal", add: { days: 180 },
    note: "180 days when exceptional circumstances kept the client away. No limit when the notice never reached them or they were in custody.",
    source: "https://www.law.cornell.edu/uscode/text/8/1229a", sourceName: "8 U.S.C. 1229a(b)(5)(C)",
  },
  {
    key: "us_address_court", title: "Tell the immigration court the new address (EOIR-33)", from: "Day of the move", add: { workingDays: 5 },
    note: "Five working days. Send a copy to Homeland Security.", source: "https://www.justice.gov/eoir/update-respondent-or-alien-information", sourceName: "EOIR",
  },
  {
    key: "us_address_uscis", title: "Tell USCIS the new address (AR-11)", from: "Day of the move", add: { days: 10 },
    note: "Ten days after the move.", source: "https://www.law.cornell.edu/uscode/text/8/1305", sourceName: "8 U.S.C. 1305",
  },
  {
    key: "us_work", title: "Work permit: first day to apply (I-765)", from: "I-589 received", add: { days: 150 }, check: true,
    note: "150 days after a complete claim; the permit itself can come after 180. Days of delay asked for by the client do not count. The rules changed during 2026, so check them first.",
    source: "https://www.law.cornell.edu/cfr/text/8/208.7", sourceName: "8 CFR 208.7",
  },
];

const GB: readonly DeadlineRule[] = [
  {
    key: "gb_ftt", title: "Appeal to the First-tier Tribunal", from: "Day the decision was sent", add: { days: 14 },
    note: "The tribunal must receive it within 14 days after the notice was sent.", source: "https://www.legislation.gov.uk/uksi/2014/2604/article/19", sourceName: "Tribunal Procedure Rules 2014, rule 19",
  },
  {
    key: "gb_ftt_abroad", title: "Appeal to the First-tier Tribunal from outside the UK", from: "Day the client received the decision", add: { days: 28 },
    note: "28 days after the client received the decision.", source: "https://www.legislation.gov.uk/uksi/2014/2604/article/19", sourceName: "Tribunal Procedure Rules 2014, rule 19",
  },
  {
    key: "gb_permission_ftt", title: "Ask the First-tier Tribunal for permission to appeal", from: "Day the written reasons were sent", add: { days: 14 },
    note: "14 days after the written reasons were sent. 28 days if the client is outside the UK.", source: "https://www.legislation.gov.uk/uksi/2014/2604/article/33", sourceName: "Tribunal Procedure Rules 2014, rule 33",
  },
  {
    key: "gb_permission_ut", title: "Ask the Upper Tribunal for permission to appeal", from: "Day the refusal of permission was sent", add: { days: 14 },
    note: "14 days when the client is in the UK. One month when outside.", source: "https://www.legislation.gov.uk/uksi/2008/2698/article/21", sourceName: "Upper Tribunal Rules 2008, rule 21",
  },
  {
    key: "gb_renew", title: "Renew refugee permission: first day to apply", from: "Day the permission ends", add: { days: -28 },
    note: "For claims made from 2 March 2026. Apply in the last 28 days, and before the permission ends.", source: "https://www.gov.uk/claim-asylum/decision", sourceName: "GOV.UK",
  },
];

const EU_LAW = "https://eur-lex.europa.eu/eli/reg/2024/1348/oj";
const EU: readonly DeadlineRule[] = [
  {
    key: "eu_lodge", title: "Lodge the asylum application", from: "Day the claim was registered", add: { days: 21 },
    note: "21 days from registration, for claims from 12 June 2026. The authority gives an appointment.", source: EU_LAW, sourceName: "Regulation (EU) 2024/1348, Art. 28",
  },
  {
    key: "eu_appeal_short", title: "Appeal: fast, inadmissible or withdrawn claim", from: "Day the decision was notified", add: { days: 5 }, check: true,
    note: "Each country chooses 5 to 10 days. This is the shortest. Read the decision for the exact limit.", source: EU_LAW, sourceName: "Regulation (EU) 2024/1348, Art. 67",
  },
  {
    key: "eu_appeal", title: "Appeal: ordinary refusal", from: "Day the decision was notified", add: { days: 14 }, check: true,
    note: "Each country chooses two weeks to one month. This is the shortest. Read the decision for the exact limit.", source: EU_LAW, sourceName: "Regulation (EU) 2024/1348, Art. 67",
  },
  {
    key: "eu_stay", title: "Ask to stay in the country during the appeal", from: "Day the decision was notified", add: { days: 5 }, check: true,
    note: "At least 5 days, when the appeal does not stop removal by itself. Many lawyers send it with the appeal.", source: EU_LAW, sourceName: "Regulation (EU) 2024/1348, Art. 68",
  },
];

export function rulesFor(country: string): readonly DeadlineRule[] {
  if (country === "US") return US;
  if (country === "GB") return GB;
  return countryByCode(country)?.eu ? EU : [];
}
export const ruleByKey = (key: string | null | undefined) => [...US, ...GB, ...EU].find((rule) => rule.key === key);

const DAY = 24 * 60 * 60 * 1000;
export const isDay = (value: string | undefined): value is string =>
  Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value);

/** Calendar days only, so no time zone can move the result. */
export function countDeadline(from: string, add: DeadlineRule["add"]): string {
  const [year, month, day] = from.split("-").map(Number);
  const target = new Date(Date.UTC(year + (add.years ?? 0), month - 1 + (add.months ?? 0), 1));
  // 29 February in a year without one becomes the 28th.
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(day, lastDay));
  let time = target.getTime() + (add.days ?? 0) * DAY;
  for (let left = add.workingDays ?? 0; left > 0; ) {
    time += DAY;
    if (![0, 6].includes(new Date(time).getUTCDay())) left -= 1;
  }
  return new Date(time).toISOString().slice(0, 10);
}

export const isWeekend = (day: string) => [0, 6].includes(new Date(day).getUTCDay());
