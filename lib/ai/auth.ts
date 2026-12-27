import { createSupabaseServerClient } from "@/lib/supabase/server";
import { whyFeatureOff } from "@/lib/server/firm-access";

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
    .select("firm_id, full_name, role")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.firm_id || profile.role === "client") {
    return { ok: false, status: 403, message: "Firm profile required." };
  }

  const off = await whyFeatureOff(profile.firm_id, "ai");
  if (off) return { ok: false, status: 403, message: off };

  return {
    ok: true,
    user: {
      userId: user.id,
      firmId: profile.firm_id,
      fullName: profile.full_name || user.email?.split("@")[0] || "User",
    },
  };
}
