import { createElement, Fragment, type ReactNode } from "react";
import type { Locale } from "@/lib/i18n/config";

/**
 * Text is written in English in the code and looked up in lib/i18n/ur/*.json.
 * The English sentence is the key, so anything not translated yet shows in English.
 * {0}, {1} stand for values and <0>…</0> for an element such as a link.
 */
export type Dictionary = Record<string, string>;
type Arg = ReactNode | ((children: ReactNode) => ReactNode);

const MONTHS: Dictionary = {
  Jan: "جنوری", Feb: "فروری", Mar: "مارچ", Apr: "اپریل", May: "مئی", Jun: "جون",
  Jul: "جولائی", Aug: "اگست", Sep: "ستمبر", Sept: "ستمبر", Oct: "اکتوبر", Nov: "نومبر", Dec: "دسمبر",
  January: "جنوری", February: "فروری", March: "مارچ", April: "اپریل", June: "جون", July: "جولائی",
  August: "اگست", September: "ستمبر", October: "اکتوبر", November: "نومبر", December: "دسمبر",
  Mon: "پیر", Tue: "منگل", Wed: "بدھ", Thu: "جمعرات", Fri: "جمعہ", Sat: "ہفتہ", Sun: "اتوار",
  Monday: "پیر", Tuesday: "منگل", Wednesday: "بدھ", Thursday: "جمعرات", Friday: "جمعہ", Saturday: "ہفتہ", Sunday: "اتوار",
  AM: "صبح", PM: "شام", h: "گھنٹے", min: "منٹ", hour: "گھنٹہ", hours: "گھنٹے",
};

const fill = (text: string, args: readonly unknown[]) =>
  text.replace(/\{(\d+)\}/g, (_, index) => String(args[Number(index)] ?? ""));

function buildRich(text: string, args: readonly Arg[]): ReactNode[] {
  const out: ReactNode[] = [];
  const pattern = /<(\d+)>([\s\S]*?)<\/\1>|\{(\d+)\}/g;
  let last = 0;
  for (let match = pattern.exec(text); match; match = pattern.exec(text)) {
    if (match.index > last) out.push(text.slice(last, match.index));
    const arg = args[Number(match[1] ?? match[3])];
    const content = match[1] !== undefined ? buildRich(match[2], args) : null;
    out.push(createElement(Fragment, { key: match.index }, typeof arg === "function" ? arg(content) : (arg as ReactNode)));
    last = pattern.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const compiled = new WeakMap<Dictionary, { test: RegExp; order: number[]; text: string }[]>();

/** Sentences from the server arrive with their values filled in; find the sentence they came from. */
function matchTemplate(dictionary: Dictionary, text: string) {
  let templates = compiled.get(dictionary);
  if (!templates) {
    templates = Object.entries(dictionary)
      .filter(([key]) => /\{\d\}/.test(key) && !/<\d>/.test(key) && key.replace(/\{\d\}/g, "").trim().length > 5)
      .sort(([a], [b]) => b.length - a.length)
      .map(([key, value]) => ({
        test: new RegExp(`^${key.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\{\d\}/g, "([\\s\\S]*?)")}$`),
        order: [...key.matchAll(/\{(\d)\}/g)].map((match) => Number(match[1])),
        text: value,
      }));
    compiled.set(dictionary, templates);
  }
  for (const template of templates) {
    const match = template.test.exec(text);
    if (!match) continue;
    const args: string[] = [];
    template.order.forEach((position, index) => { args[position] = match[index + 1]; });
    return fill(template.text, args.map((arg) => translateValue(arg, dictionary)));
  }
  return text;
}

/** A value inside a sentence: a known word, a shorter sentence, a date, or a name that stays as it is. */
function translateValue(value: string, dictionary: Dictionary): string {
  if (Object.hasOwn(dictionary, value)) return dictionary[value];
  const sentence = value.includes(" ") ? matchTemplate(dictionary, value) : value;
  return sentence === value ? urduDate(value) : sentence;
}

export function createTranslator(locale: Locale, dictionary: Dictionary | null) {
  /** Fixed text, or a value that may be fixed text. Anything unknown comes back unchanged. */
  function t<T extends string | null | undefined>(text: T, args?: readonly unknown[]): T extends string ? string : T {
    if (typeof text !== "string") return text as never;
    const found = (dictionary && Object.hasOwn(dictionary, text) ? dictionary[text] : null) ?? text;
    return (args ? fill(found, args) : found) as never;
  }
  /** Text with links or bold words in it. */
  t.rich = (text: string, args: readonly Arg[]): ReactNode => buildRich(t(text), args);
  /** Errors and notices written by the server or a form check. */
  t.msg = <T,>(text: T): T => {
    if (typeof text !== "string" || !dictionary) return text;
    return (Object.hasOwn(dictionary, text) ? dictionary[text] : matchTemplate(dictionary, text)) as T;
  };
  /** Dates, times and durations that are already formatted: "24 Dec 2026", "1 h 30 min". */
  t.date = <T,>(text: T): T => {
    if (typeof text !== "string" || locale !== "ur") return text;
    return translateDate(text) as T;
  };
  t.locale = locale;
  return t;
}

/** "about 2 hours ago" -> "2 گھنٹے پہلے" */
const AGO: Dictionary = { minute: "منٹ", hour: "گھنٹے", day: "دن", month: "ماہ", year: "سال" };

function translateDate(text: string) {
  const ago = /^(?:(less than) |about |almost |over )?(an?|\d+) (minute|hour|day|month|year)s? ago$/.exec(text);
  if (ago) return ago[1] ? "ابھی" : `${ago[2].startsWith("a") ? 1 : ago[2]} ${AGO[ago[3]]} پہلے`;
  return text
    .replace(/(\d{1,2}(?::\d{2})?)\s?(AM|PM)\b/gi, (_, time: string, half: string) => `${dayPart(time, half)} ${time}`)
    .replace(/[A-Za-z]+/g, (word) => MONTHS[word] ?? word)
    .replace(/,/g, "،");
}

/** A value inside a sentence is changed only when it is clearly a date. */
const urduDate = (text: string) =>
  /^[\d\s,:.apm-]*\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)[a-z]*\b[\d\s,:.apm-]*$|^[\d:.]+ (?:am|pm|hours?)$/i.test(text) ? translateDate(text) : text;

/** Urdu says which part of the day it is, not AM or PM. */
function dayPart(time: string, half: string) {
  const hour = (Number(time.split(":")[0]) % 12) + (half.toUpperCase() === "PM" ? 12 : 0);
  if (hour < 4 || hour >= 20) return "رات";
  if (hour < 12) return "صبح";
  if (hour < 16) return "دوپہر";
  return "شام";
}

export type Translator = ReturnType<typeof createTranslator>;
