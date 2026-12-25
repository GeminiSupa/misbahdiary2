import { createSupabaseServerClient } from "@/lib/supabase/server";
import { supabaseAdminClient } from "@/lib/supabase/admin";
import type { User } from "@supabase/supabase-js";
import { whyFeatureOff } from "@/lib/server/firm-access";

export type ClientRole = "client" | "lawyer_admin";

/** The only client fields portal code may rely on (no internal notes etc.). */
export type PortalClient = {
  id: string;
  firm_id: string;
  full_name: string;
  email: string | null;
};

/**
 * Returns the enabled client record mapped to the auth user, or null.
 * Portal clients have no direct table access (see security hardening
 * migration), so this lookup runs with the service role and selects only
 * portal-safe columns.
 */
export async function getClientFromUser(userId: string): Promise<PortalClient | null> {
  const { data, error } = await supabaseAdminClient
    .from("clients")
    .select("id, firm_id, full_name, email")
    .eq("auth_user_id", userId)
    .eq("portal_enabled", true)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to resolve client from user: ${error.message}`);
  }

  return data ?? null;
}

/**
 * Role detection for shared auth:
 * - user mapped in clients.auth_user_id + portal_enabled => "client"
 * - otherwise keep existing app role model => "lawyer_admin"
 */
export async function detectUserRole(userId: string): Promise<ClientRole> {
  const client = await getClientFromUser(userId);
  return client ? "client" : "lawyer_admin";
}

/**
 * Central request-time guard for client APIs.
 * Validates the user session and active client mapping on every request.
 *
 * `db` is a service-role client: every query made with it MUST be filtered by
 * `client.id` / `client.firm_id` and select only portal-safe columns.
 */
export async function requireClientPortalAccess(): Promise<{
  db: typeof supabaseAdminClient;
  user: User;
  client: PortalClient;
}> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    const unauthorizedError = new Error("Unauthorized");
    (unauthorizedError as Error & { status?: number }).status = 401;
    throw unauthorizedError;
  }

  const client = await getClientFromUser(user.id);
  if (!client || (await whyFeatureOff(client.firm_id, "portal"))) {
    const forbiddenError = new Error("Forbidden");
    (forbiddenError as Error & { status?: number }).status = 403;
    throw forbiddenError;
  }

  return { db: supabaseAdminClient, user, client };
}
