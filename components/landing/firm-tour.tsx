"use client";

import { useRef, useState } from "react";
import { AppScreenshot } from "@/components/landing/app-screenshot";
import { cn } from "@/lib/utils";
import { useT } from "#i18n";

const SCREENS = [
  { name: "dashboard", label: "Dashboard", text: "Hearings, open matters and money owed, for the whole firm." },
  { name: "matters", label: "Matters", text: "Every case with its court, number and stage, as a list or a board." },
  { name: "messages", label: "Messages", text: "Instructions to juniors and staff stay with the firm, not in private chats." },
  { name: "activity", label: "Activity", text: "See who changed what, and when." },
];

export function FirmTour() {
  const t = useT();
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const screen = SCREENS[active];

  const onKeyDown = (event: React.KeyboardEvent) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (active + step + SCREENS.length) % SCREENS.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label={t("Screens for firms")} onKeyDown={onKeyDown} className="grid grid-cols-2 gap-2 sm:flex">
        {SCREENS.map((item, index) => (
          <button
            key={item.name}
            ref={(node) => {
              tabs.current[index] = node;
            }}
            type="button"
            role="tab"
            id={`firm-tab-${item.name}`}
            aria-selected={active === index}
            aria-controls="firm-panel"
            tabIndex={active === index ? 0 : -1}
            onClick={() => setActive(index)}
            className={cn(
              "press min-h-11 rounded-lg px-4 text-base font-semibold",
              active === index ? "bg-brand text-brand-navy" : "bg-white/10 text-white hover:bg-white/15",
            )}
          >
            {t(item.label)}
          </button>
        ))}
      </div>
      <div id="firm-panel" role="tabpanel" aria-labelledby={`firm-tab-${screen.name}`}>
        <p className="mt-5 min-h-14 text-lg text-white/80 sm:min-h-0">{t(screen.text)}</p>
        <div key={screen.name} className="screen-in mx-auto mt-6 max-h-[460px] max-w-[300px] overflow-hidden rounded-t-[1.75rem] sm:max-h-none sm:max-w-none sm:rounded-xl sm:ring-1 sm:ring-white/20">
          <AppScreenshot name={screen.name} alt={t("{0} screen in Lawyer Diary", [t(screen.label)])} />
        </div>
      </div>
    </div>
  );
}
