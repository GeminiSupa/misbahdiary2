"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useT } from "#i18n";

const STEPS = [
  {
    when: "Before court",
    title: "Know where to be, and when",
    text: "Today’s hearings in order, with the time, court room and your own note to bring the original documents. Add any of them to your phone’s calendar.",
    screen: "calendar",
    alt: "Hearings screen with today’s dates, court room and notes",
  },
  {
    when: "In the corridor",
    title: "Find the file before the clerk does",
    text: "Search by client, case number or court. The parties, stage, past dates and documents of the matter open together.",
    screen: "matters",
    alt: "Matters list with writ petition numbers, courts and stages",
  },
  {
    when: "Between hearings",
    title: "Call the client from their record",
    text: "Every client’s number is one tap away, beside their matters and invoices. No more scrolling through WhatsApp for it.",
    screen: "clients",
    alt: "Client list with phone numbers and call buttons",
  },
  {
    when: "End of the day",
    title: "Bill it while you remember it",
    text: "Make a PKR invoice, share the PDF and record part payments. What is unpaid and overdue stays at the top.",
    screen: "billing",
    alt: "Billing screen with outstanding, overdue and collected PKR amounts",
  },
];

function Phone({ screen, alt, className }: { screen: string; alt: string; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-[2.4rem] bg-brand-navy p-2 shadow-[0_30px_60px_-20px_rgba(11,26,51,0.45)]", className)}>
      <Image
        src={`/screenshots/app/${screen}-phone.webp`}
        alt={alt}
        width={780}
        height={1560}
        sizes="300px"
        className="h-auto w-full rounded-[1.95rem]"
      />
    </div>
  );
}

/** Four moments of a court day. On wide screens one phone stays put and changes as you scroll. */
export function DayStory() {
  const t = useT();
  const [active, setActive] = useState(0);
  const steps = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.step));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    steps.current.forEach((step) => step && observer.observe(step));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="mx-auto max-w-6xl lg:grid lg:grid-cols-[1fr_300px] lg:gap-24">
      <ol>
        {STEPS.map((step, index) => (
          <li
            key={step.screen}
            data-step={index}
            ref={(node) => {
              steps.current[index] = node;
            }}
            className="border-t border-[#c9d2e0] py-10 lg:flex lg:min-h-[62vh] lg:flex-col lg:justify-center lg:py-12"
          >
            <p className="text-base font-semibold text-brand-text">{t(step.when)}</p>
            <h3 className="mt-2 max-w-lg text-2xl font-bold leading-tight sm:text-3xl">{t(step.title)}</h3>
            <p className="mt-3 max-w-lg text-lg leading-relaxed text-muted-foreground">{t(step.text)}</p>
            <div className="rise mx-auto mt-8 h-[380px] max-w-[290px] overflow-hidden lg:hidden">
              <Phone screen={step.screen} alt={t(step.alt)} />
            </div>
          </li>
        ))}
      </ol>

      <div className="hidden lg:block">
        <div className="sticky top-24">
          <div className="grid">
            {STEPS.map((step, index) => (
              <div
                key={step.screen}
                aria-hidden={active !== index}
                className={cn(
                  "col-start-1 row-start-1 transition-[opacity,transform] duration-500 ease-out",
                  active === index ? "opacity-100" : index < active ? "-translate-y-6 opacity-0" : "translate-y-6 opacity-0",
                )}
              >
                <Phone screen={step.screen} alt={t(step.alt)} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
