import type { Region } from "@/lib/immigration/countries";

/** Choices for an asylum or immigration case. Stored in English, shown in the reader's language. */
export const ROUTES = [
  "Asylum claim", "Humanitarian or subsidiary protection", "Removal or deportation case", "Refugee family reunion", "Fresh claim or reopening",
  "Trafficking or modern slavery", "Stay on human rights grounds", "Family visa", "Work visa", "Study visa", "Permanent residence", "Citizenship", "Other immigration case",
] as const;

export const STAGES: Record<Region, readonly string[]> = {
  us: [
    "Preparing", "Filed with USCIS (Form I-589)", "Fingerprints", "Asylum interview", "Sent to immigration court", "First court date (master calendar)",
    "Full hearing (merits)", "Appeal at the Board of Immigration Appeals", "Federal court", "Granted", "Refused", "Closed",
  ],
  uk: [
    "Preparing", "Claim registered (screening)", "Asylum interview", "Waiting for the Home Office", "Appeal at the First-tier Tribunal", "Permission to appeal",
    "Appeal at the Upper Tribunal", "Court of Appeal or judicial review", "Granted", "Refused", "Closed",
  ],
  europe: [
    "Preparing", "Registered", "Waiting: which country is responsible", "Claim lodged", "Personal interview", "Accelerated or border procedure", "Waiting for a decision",
    "First appeal", "Higher appeal", "Granted", "Refused", "Closed",
  ],
};

/** What the numbers are called in each place. */
export const REFERENCES: Record<Region, { person: string; caseNumber: string; appeal: string; office: string; representation: string }> = {
  us: { person: "A-number", caseNumber: "USCIS receipt number", appeal: "Court or BIA case number", office: "Asylum office or immigration court", representation: "Form G-28 or EOIR-28 filed on" },
  uk: { person: "Home Office reference", caseNumber: "Application number (UAN)", appeal: "Appeal number", office: "Home Office unit or hearing centre", representation: "Home Office told you act for them on" },
  europe: { person: "National asylum number", caseNumber: "Application number", appeal: "Appeal number", office: "Asylum authority or court", representation: "Authority given to the lawyer on" },
};

export const GROUNDS = ["Race", "Religion", "Nationality", "Political opinion", "Particular social group", "Torture", "War or serious violence", "Human rights at stake"] as const;
export const CARE_NEEDS = ["Child without parents", "Survivor of torture", "Survivor of trafficking", "Survivor of violence at home", "Serious illness", "Disability", "Mental health", "Pregnant or with a baby", "Needs a woman interpreter or officer"] as const;
export const ARRIVAL_MANNERS = ["With a visa", "At a border post", "Between border posts", "By sea", "Transfer from another country", "Not known"] as const;
export const DECISIONS = ["Waiting", "Refugee status", "Humanitarian or subsidiary protection", "Other permission to stay", "Refused, can appeal", "Refused, no right of appeal in the country", "Not admitted (inadmissible)", "Withdrawn"] as const;
export const RELEASE = ["No request yet", "Bond or bail requested", "Bond or bail refused", "Released on bond or bail", "Released"] as const;
export const FUNDING = ["Client pays", "Legal aid requested", "Legal aid granted", "Free or pro bono", "Organisation pays"] as const;
export const RELATIONS = ["Husband or wife", "Partner", "Child", "Parent", "Brother or sister", "Other relative"] as const;
export const APPOINTMENTS = ["Hearing", "Interview", "Fingerprints", "Bail or bond hearing", "Reporting appointment", "Meeting with the client", "Medical report", "Visa appointment"] as const;

export const CHECKLIST_STATUS = {
  needed: "Needed", asked: "Asked for", received: "Received", translating: "Being translated", ready: "Ready", filed: "Filed",
} as const;
export type ChecklistStatus = keyof typeof CHECKLIST_STATUS;

/** Papers most cases of this kind ask for. The lawyer edits the list. true: usually needs a translation. */
const COMMON: readonly [string, boolean][] = [
  ["Passport or identity papers, every page", true],
  ["Birth and marriage certificates of the family", true],
  ["Proof of the date and way of arrival", false],
  ["Signed statement in the client's own words", true],
  ["Evidence of what happened: letters, photos, police or court papers", true],
  ["Medical or psychological report", false],
  ["Statements from witnesses", true],
  ["Country reports", false],
  ["Proof of address", false],
];
export const STARTER_PAPERS: Record<Region, readonly [string, boolean][]> = {
  us: [["Form I-589 with every part answered", false], ...COMMON, ["Passport photos", false], ["Certificate of the translator with each translation", false], ["Every notice from USCIS and the court (I-94, I-862)", false]],
  uk: [["Signed authority for you to act", false], ...COMMON, ["Asylum registration card (ARC)", false], ["Interview record", false], ["Refusal letter with the date it was sent", false], ["Proof of income for legal aid", false]],
  europe: [["Signed authority for you to act", false], ...COMMON, ["Asylum registration document", false], ["Interview record", false], ["Decision with proof of the day it was notified", false], ["Papers on relatives in other EU countries", true]],
};
