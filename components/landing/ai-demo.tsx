"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { RotateCcw, Sparkles } from "lucide-react";
import { useT } from "#i18n";

const NOTES = "Client Ahmed Raza sold cloth to a shop owner in Lahore, Bilal Traders. They gave a cheque for Rs 800,000. The bank returned it on 3 November. He wants his money back.";

const FIELDS = [
  { label: "Client", value: "Ahmed Raza, cloth seller" },
  { label: "Opposing party", value: "Bilal Traders" },
  { label: "District", value: "Lahore" },
  { label: "Case number", value: "Not in your notes, left empty" },
];

/** Courts work in English, so the draft is never translated. */
const DRAFT = [
  "SUIT FOR RECOVERY OF RS. 800,000",
  "1. That the plaintiff supplied cloth to the defendant.",
  "2. That the defendant issued a cheque for Rs. 800,000 in payment.",
  "3. That the bank returned the cheque unpaid on 3 November [year].",
  "Prayer: a decree for Rs. 800,000 with costs.",
];

const QUESTIONS = ["Which bank is the cheque from?", "Do you have the bank’s return memo?"];

const WORD = 60;
const after = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/**
 * Rough notes turning into case details and a draft. All the text is in the HTML; the
 * script only plays it in once it is on screen, and never for people who prefer less motion.
 */
export function AiDemo() {
  const t = useT();
  // The whole card is taller than a phone screen, so the first box decides when to start.
  const notes = useRef<HTMLParagraphElement>(null);
  const [state, setState] = useState<"done" | "waiting" | "playing">("done");
  const [run, setRun] = useState(0);

  useEffect(() => {
    const node = notes.current;
    if (!node || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let started = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setState("playing");
          observer.disconnect();
        } else if (!started) setState("waiting");
        started = true;
      },
      { threshold: 0.6 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const words = t(NOTES).split(" ");
  const fieldsAt = words.length * WORD + 500;
  const draftAt = fieldsAt + FIELDS.length * 280 + 500;
  const questionsAt = draftAt + DRAFT.length * 320 + 300;

  return (
    <div data-state={state} className="ai-demo rounded-2xl border border-border bg-white p-4 text-foreground sm:p-6">
      <div className="flex min-h-11 items-center justify-between gap-3">
        <p className="flex items-center gap-2 font-semibold"><Sparkles className="h-5 w-5 text-brand-text" aria-hidden />{t("AI draft assist")}</p>
        <button
          type="button"
          onClick={() => {
            setState("playing");
            setRun(run + 1);
          }}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-[15px] font-medium text-muted-foreground hover:text-foreground motion-reduce:hidden"
        >
          <RotateCcw className="h-4 w-4" aria-hidden />{t("Play again")}
        </button>
      </div>

      <div key={run} className="mt-2 grid gap-4 md:grid-cols-[1fr_1.15fr] md:gap-6">
        <div>
          <p className="text-[15px] text-muted-foreground">{t("Your rough notes")}</p>
          <p ref={notes} className="mt-1.5 rounded-xl border border-border bg-[#f5f7fa] p-4 leading-relaxed">
            {words.map((word, index) => (
              <span key={index} className="ai-word" style={after(index * WORD)}>{word}{" "}</span>
            ))}
          </p>
          <dl className="mt-4">
            {FIELDS.map(({ label, value }, index) => (
              <div key={label} className="ai-line flex flex-wrap justify-between gap-x-4 border-t border-border py-2.5" style={after(fieldsAt + index * 280)}>
                <dt className="text-muted-foreground">{t(label)}</dt>
                <dd className="font-semibold">{t(value)}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div>
          <p className="text-[15px] text-muted-foreground">{t("First draft")}</p>
          <div lang="en" dir="ltr" className="mt-1.5 space-y-2 rounded-xl border border-border p-4 text-start leading-relaxed">
            {DRAFT.map((line, index) => (
              <p key={line} className={`ai-line ${index ? "" : "font-bold"}`} style={after(draftAt + index * 320)}>{line}</p>
            ))}
          </div>
          <div className="ai-line mt-4 rounded-xl bg-brand-soft p-4" style={after(questionsAt)}>
            <p className="font-semibold">{t("Questions for the client")}</p>
            <ul className="mt-1 list-disc ps-5">
              {QUESTIONS.map((question) => <li key={question}>{t(question)}</li>)}
            </ul>
          </div>
        </div>
      </div>
      <p className="mt-4 text-[15px] text-muted-foreground">{t("Example with made-up names. AI makes mistakes, so check every draft before you use it.")}</p>
    </div>
  );
}
