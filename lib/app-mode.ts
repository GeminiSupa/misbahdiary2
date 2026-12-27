/**
 * The Android app (see android/) opens this site and adds "VakeelDiaryApp/1.0"
 * to its browser name. Anyone can send that name, so it may only ever hide
 * things or change where a link leads. It must never give access to anything.
 */
export const APP_ID = "com.vakeeldiary.app";
/** The app opens addresses that start with this. */
export const APP_SCHEME = "com.vakeeldiary.app";

export function isAndroidApp(userAgent: string | null | undefined): boolean {
  return Boolean(userAgent?.includes("VakeelDiaryApp/"));
}

/**
 * The address a Google sign-in or an emailed link returns to. Those open in the
 * phone's browser, while the key that completes the sign-in is in the app, so
 * `app=1` asks /auth/callback to hand the visitor back to the app.
 */
export function authCallbackUrl(next: string): string {
  // Always the address the visitor started from: the key is a cookie there.
  const url = new URL("/auth/callback", window.location.origin);
  url.searchParams.set("next", next);
  if (isAndroidApp(navigator.userAgent)) url.searchParams.set("app", "1");
  return url.toString();
}
