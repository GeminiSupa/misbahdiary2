import { cache } from "react";
import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { publicError } from "@/lib/server/public-error";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type Result = { success: boolean; message?: string };
export type Values = Record<string, string>;
export const fail = (message: string): Result => ({ success: false, message });

/** The signed-in person, their firm, and whether they may see the firm's money. */
export const getMember = cache(async () => {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");
  const { data: profile } = await supabase.from("profiles").select("firm_id, role, full_name").eq("id", user.id).maybeSingle();
  if (!profile?.firm_id) redirect("/onboarding");
  const { data: firm } = await supabase.from("firms").select("name, owner_id").eq("id", profile.firm_id).maybeSingle();
  // The layout there explains that a client is not part of the team.
  if (profile.role === "client" && firm?.owner_id !== user.id) redirect("/dashboard");
  return {
    // The accounts tables are newer than the generated database types.
    db: supabase as unknown as SupabaseClient,
    userId: user.id,
    firmId: profile.firm_id,
    firmName: firm?.name ?? "",
    isPrincipal: firm?.owner_id === user.id || profile.role === "principal_partner",
  };
});

type DbError = { code?: string; message: string };

/** P0001 and 42501 carry sentences written for people in the migration. Everything else is logged and hidden. */
export function officeError(context: string, error: DbError): Result {
  if (error.code === "P0001" || (error.code === "42501" && /owner or a principal/.test(error.message))) return fail(error.message);
  return fail(publicError(context, error));
}

/** The table does not exist until the database update has been run. */
export const notSetUp = (error: DbError | null) => Boolean(error && ["42P01", "PGRST205", "PGRST202", "42883"].includes(error.code ?? ""));

export const money = (value: string | undefined) => {
  const amount = Number(String(value ?? "").replace(/,/g, "") || 0);
  return Number.isFinite(amount) && amount >= 0 && amount < 1e11 ? Math.round(amount * 100) / 100 : null;
};
