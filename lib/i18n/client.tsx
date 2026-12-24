"use client";

import { createContext, useContext, type ReactNode } from "react";
import { createTranslator, type Translator } from "@/lib/i18n/translate";

const english = createTranslator("en", null);
const TranslatorContext = createContext<Translator>(english);

export function TranslatorProvider({ value, children }: { value: Translator; children: ReactNode }) {
  return <TranslatorContext.Provider value={value}>{children}</TranslatorContext.Provider>;
}

export const useT = () => useContext(TranslatorContext);
export const useLocale = () => useT().locale;

/** Only async Server Components may call this; it exists so both entry points export the same names. */
export const getT = async (): Promise<Translator> => {
  throw new Error("getT() is for Server Components. Use useT() here.");
};
