"use client";

import type { ReactNode } from "react";
import { DirectionProvider } from "@radix-ui/react-direction";
import { TranslatorProvider } from "@/lib/i18n/client";
import { createTranslator } from "@/lib/i18n/translate";
import ui from "@/lib/i18n/ur/ui.json";

const urdu = createTranslator("ur", ui);

/** Loaded only on Urdu pages, so English visitors never download the Urdu text. */
export default function UrduProvider({ children }: { children: ReactNode }) {
  return (
    <DirectionProvider dir="rtl">
      <TranslatorProvider value={urdu}>{children}</TranslatorProvider>
    </DirectionProvider>
  );
}
