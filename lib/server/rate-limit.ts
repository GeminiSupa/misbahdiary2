import { supabaseAdminClient } from "@/lib/supabase/admin";

/**
 * Rate limiting shared by every server instance.
 *
 * Hits are stored in Postgres (public.hit_rate_limit), so limits hold on
 * serverless hosts where each instance has its own memory. If the database
 * function is unavailable (migration not applied yet, network error) it falls
 * back to a per-instance in-memory limiter rather than failing open entirely.
 */

const memoryHits = new Map<string, number[]>();
let warnedAboutFallback = false;

function memoryLimit(key: string, windowSeconds: number, max: number): boolean {
  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const recent = (memoryHits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    memoryHits.set(key, recent);
    return true;
  }
  recent.push(now);
  memoryHits.set(key, recent);
  return false;
}

/** Records one hit for `key`. Returns true when the caller is over the limit. */
export async function isRateLimited(key: string, windowSeconds: number, max: number): Promise<boolean> {
  try {
    const { data, error } = await supabaseAdminClient.rpc("hit_rate_limit", {
      p_key: key,
      p_window_seconds: windowSeconds,
      p_max: max,
    });
    if (error) throw error;
    return data === true;
  } catch (error) {
    if (!warnedAboutFallback) {
      warnedAboutFallback = true;
      console.warn(
        "Persistent rate limiting unavailable; using in-memory fallback. Apply supabase/migrations/20261202_security_hardening.sql.",
        error instanceof Error ? error.message : error,
      );
    }
    return memoryLimit(key, windowSeconds, max);
  }
}

/** Best-effort client IP. The first two headers are set by Netlify and Vercel and cannot be forged there. */
export function getClientIp(request: Request): string {
  return (
    request.headers.get("x-nf-client-connection-ip")?.trim() ||
    request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}
