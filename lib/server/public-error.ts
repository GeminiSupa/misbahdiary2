/**
 * Turn an internal error into a message that is safe to show users.
 * The real error (database/auth details) is logged on the server only.
 */
export function publicError(context: string, error: unknown): string {
  const detail =
    error && typeof error === "object" && "message" in error
      ? String((error as { message: unknown }).message)
      : String(error ?? "");
  console.error(`[${context}]`, detail);
  return `${context}. Please try again.`;
}
