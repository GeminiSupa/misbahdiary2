import "server-only";
import { cache, use } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { IN_PAKISTAN, withMoney } from "@/lib/place";
import { supabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PAKISTAN_ZONE } from "@/lib/time";

/** Reads every column, because country and currency exist only after the 20261231 update. */
export const getPlaceOfFirm = cache(async (firmId: string) => {
  const { data } = await (supabaseAdminClient as unknown as SupabaseClient).from("firms").select("*").eq("id", firmId).maybeSingle();
  const firm = data as { country?: string; currency?: string; timezone?: string | null } | null;
  // Firms in Pakistan keep Pakistan time and rupees, whatever the older time zone field says.
  if (!firm?.country || firm.country === "PK") return withMoney(IN_PAKISTAN);
  return withMoney({ country: firm.country, currency: firm.currency ?? "USD", zone: firm.timezone || PAKISTAN_ZONE });
});

/** The place of the signed-in person's firm. */
export const getFirmPlace = cache(async () => {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = user ? await supabase.from("profiles").select("firm_id").eq("id", user.id).maybeSingle() : { data: null };
  return profile?.firm_id ? getPlaceOfFirm(profile.firm_id) : withMoney(IN_PAKISTAN);
});

export async function getPlaceOfPerson(userId: string) {
  const { data } = await supabaseAdminClient.from("profiles").select("firm_id").eq("id", userId).maybeSingle();
  return data?.firm_id ? getPlaceOfFirm(data.firm_id) : withMoney(IN_PAKISTAN);
}

/** For Server Components that are not async. The same name works in Client Components. */
export const useFirmPlace = () => use(getFirmPlace());
