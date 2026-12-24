"use server";

import { isLocale } from "@/lib/i18n/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/** Keeps the choice in the person's own profile, so their other devices follow it. */
export async function saveLanguage(locale: string) {
  if (!isLocale(locale)) return;
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return;
  await supabase.from("profiles").update({ language_preference: locale }).eq("id", data.user.id);
}
