import { use } from "react";
import { locale as rootLocale } from "next/root-params";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { createTranslator, type Dictionary } from "@/lib/i18n/translate";
import pages from "@/lib/i18n/ur/pages.json";
import ui from "@/lib/i18n/ur/ui.json";

const urdu: Dictionary = { ...pages, ...ui };
const translators = { en: createTranslator("en", null), ur: createTranslator("ur", urdu) };

export async function getLocale(): Promise<Locale> {
  const value = await rootLocale();
  return isLocale(value) ? value : "en";
}

export const translatorFor = (locale: Locale) => translators[locale];
/** For async Server Components. */
export const getT = async () => translators[await getLocale()];
/** For components that are not async. The same name works in Client Components. */
export const useT = () => use(getT());
export const useLocale = () => use(getLocale());
