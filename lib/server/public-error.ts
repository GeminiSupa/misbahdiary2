/**
 * Turn an internal error into a message that is safe to show users.
 * The real error (database/auth details) is logged on the server only.
 */
export function publicError(context: string, error: unknown): string {
  // VD001 is a plan limit (see supabase/migrations/20261228_plans_and_limits.sql), written for people.
  if (error && typeof error === "object" && (error as { code?: string }).code === "VD001") {
    return (error as { message?: string }).message ?? context;
  }
  const detail =
    error && typeof error === "object" && "message" in error
      ? String((error as { message: unknown }).message)
      : String(error ?? "");
  console.error(`[${context}]`, detail);
  return `${context}. Please try again.`;
}
