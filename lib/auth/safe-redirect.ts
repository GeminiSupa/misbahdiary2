const INTERNAL_ORIGIN = "https://internal.invalid";

/**
 * Returns `value` only if it is a same-site path ("/cases/1?tab=x"), else `fallback`.
 * Blocks protocol-relative and backslash tricks ("//evil.com", "/\\evil.com")
 * that browsers treat as external URLs.
 */
export function safeInternalPath(value: string | null | undefined, fallback = "/dashboard"): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return fallback;
  if (value.includes("\\") || /[\u0000-\u001f\u007f]/.test(value)) return fallback;

  try {
    const url = new URL(value, INTERNAL_ORIGIN);
    if (url.origin !== INTERNAL_ORIGIN) return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}
