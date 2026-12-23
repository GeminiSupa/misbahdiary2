import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";

/**
 * Returns the id of the enabled client-portal record linked to the signed-in
 * user, or null. Uses a security-definer database function, so it works even
 * though portal clients have no direct read access to the clients table.
 */
export async function getLinkedPortalClientId(
  supabase: SupabaseClient<Database>,
): Promise<string | null> {
  const { data, error } = await supabase.rpc("portal_linked_client_id");
  if (error) {
    console.error("Unable to resolve client portal link:", error.message);
    return null;
  }
  return typeof data === "string" && data.length > 0 ? data : null;
}
