import "server-only";
import { cache } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Feature } from "@/lib/constants/plans";
import { supabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/** The plan tables are not in the generated database types. */
export const plansDb = supabaseAdminClient as unknown as SupabaseClient;

export type FirmAccess = { maxUsers: number; featuresOff: string[]; paused: boolean };
const EVERYTHING: FirmAccess = { maxUsers: 0, featuresOff: [], paused: false };

/**
 * What a firm may use. If it cannot be read (or the database update has not been
 * run yet) everything stays on: a fault here must not lock lawyers out of their cases.
 */
export const getFirmAccess = cache(async (firmId: string): Promise<FirmAccess> => {
  const { data, error } = await plansDb.rpc("firm_limits", { p_firm: firmId }).maybeSingle();
  if (error && error.code !== "PGRST202") console.error("[Could not load the firm's plan]", error.message);
  if (!data) return EVERYTHING;
  const row = data as { max_users: number; features_off: string[]; paused: boolean };
  return { maxUsers: row.max_users, featuresOff: row.features_off, paused: row.paused };
});

const PAUSED = "Your firm's account is paused. Contact us to open it again.";
const NOT_INCLUDED = "Your firm's plan does not include this. Contact us to add it.";

/** Why this firm cannot use the feature, or null when it can. */
export async function whyFeatureOff(firmId: string, feature: Feature): Promise<string | null> {
  const access = await getFirmAccess(firmId);
  if (access.paused) return PAUSED;
  return access.featuresOff.includes(feature) ? NOT_INCLUDED : null;
}

/** The same, for the signed-in person's firm. People without a firm are stopped elsewhere. */
export const whyMyFeatureOff = cache(async (feature: Feature): Promise<string | null> => {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from("profiles").select("firm_id").eq("id", user.id).maybeSingle();
  return profile?.firm_id ? whyFeatureOff(profile.firm_id, feature) : null;
});
