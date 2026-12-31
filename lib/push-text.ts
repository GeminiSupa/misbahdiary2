/**
 * What a phone shows on its lock screen. Anyone can read that, so names, case numbers
 * and places never appear in it: only what kind of thing it is, and when.
 */
const WORDS: Record<string, string> = {
  enquiry: "You have a new message",
  message: "You have a new message",
  billing: "News about an invoice",
  invoice: "News about an invoice",
  signature: "A document was signed",
  hearing: "A date in your calendar changed",
  listing: "News about your public listing",
};
/** Titles that create_due_reminders writes. */
const REMINDER = /^(?:[A-Z][A-Za-z ]{2,40}: (?:today|tomorrow|in \d{1,2} days)|Your licence ends soon)$/;

export const PUSH_BODY = "Open Lawyer Diary to see it.";

export const pushTitle = (type: string | null, title: string) =>
  type?.endsWith("_reminder") && REMINDER.test(title) ? title : WORDS[type ?? ""] ?? "You have a new notification";

/** Only a page of our own site. */
export const pushLink = (link: string | null | undefined) => (link && /^\/(?![/\\])/.test(link) ? link : "/dashboard");
