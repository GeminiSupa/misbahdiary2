import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AuthenticatedFirmUser = {
  userId: string;
  firmId: string;
  fullName: string;
};

export async function requireFirmUser(): Promise<
  { ok: true; user: AuthenticatedFirmUser } | { ok: false; status: number; message: string }
> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { ok: false, status: 401, message: "Unauthorized" };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("firm_id, full_name")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.firm_id) {
    return { ok: false, status: 403, message: "Firm profile required." };
  }

  return {
    ok: true,
    user: {
      userId: user.id,
      firmId: profile.firm_id,
      fullName: profile.full_name || user.email?.split("@")[0] || "User",
    },
  };
}
