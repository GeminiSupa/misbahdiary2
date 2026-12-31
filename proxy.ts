import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { CITY_SLUGS } from "@/lib/constants/city-slugs";
import { isAndroidApp } from "@/lib/app-mode";
import { LOCALE_COOKIE, hasUrduAddress, isLocale, stripLocale, type Locale } from "@/lib/i18n/config";

const PUBLIC_ROUTES = [
  "/blog",
  "/guides",
  "/zakat-calculator",
  "/lawyers",
  "/for-lawyers",
  "/immigration-lawyers",
  "/overseas",
  "/features",
  "/conversation",
  "/pay",
  "/sign",
  "/api/cron",
  "/lawyers-in-islamabad",
  "/lawyers-in-lahore",
  "/lawyers-in-karachi",
  "/lawyers-in-",
  ...CITY_SLUGS.map((slug) => `/${slug}`),
  "/secp-company-registration-pakistan",
  "/sign-in",
  "/sign-up",
  "/forgot-password",
  "/reset-password",
  "/confirm",
  "/client-login",
  "/contact",
  "/invite",
  "/auth/callback",
  "/api/auth/magic-redirect",
  "/api/client/request-link",
  "/api/contact",
  "/api/content",
  "/api/exchange-rates",
  "/privacy",
  "/security",
  "/terms",
] as const;

const PROTECTED_ROUTES = [
  "/accounts",
  "/activity",
  "/admin",
  "/ai-assistant",
  "/billing",
  "/calendar",
  "/cases",
  "/clients",
  "/dashboard",
  "/enquiries",
  "/immigration",
  "/messages",
  "/my-listing",
  "/onboarding",
  "/payroll",
  "/search",
  "/settings",
  "/tasks",
  "/user-manual",
] as const;

function matchesRoute(pathname: string, route: string) {
  return pathname === route || pathname.startsWith(`${route}/`);
}

/** Files and endpoints that are the same in every language. */
function hasNoLanguage(pathname: string) {
  return (
    pathname === "/api" ||
    pathname.startsWith("/api/") ||
    pathname.startsWith("/.well-known/") ||
    pathname.toLowerCase() === "/bingsiteauth.xml" ||
    ["/robots.txt", "/sitemap.xml", "/ads.txt", "/llms.txt", "/manifest.webmanifest", "/sw.js"].includes(pathname)
  );
}

const YEAR = 60 * 60 * 24 * 365;

export async function proxy(request: NextRequest) {
  const address = request.nextUrl.pathname;
  const noLanguage = hasNoLanguage(address);
  const pathname = noLanguage ? address : stripLocale(address);
  const prefix = pathname === address ? null : address.split("/")[1];
  const saved = request.cookies.get(LOCALE_COOKIE)?.value;
  let locale: Locale = prefix === "ur" ? "ur" : isLocale(saved) ? saved : "en";

  const moveTo = (path: string) => {
    const url = request.nextUrl.clone();
    url.pathname = path;
    const move = NextResponse.redirect(url);
    if (prefix === "ur") move.cookies.set(LOCALE_COOKIE, "ur", { path: "/", maxAge: YEAR, sameSite: "lax" });
    return move;
  };

  if (!noLanguage && request.method === "GET") {
    // Pages live under app/[locale]. English has no prefix, and only public pages have an Urdu address.
    if (prefix === "en" || (prefix === "ur" && !hasUrduAddress(pathname))) return moveTo(pathname);
    if (!prefix && locale === "ur" && hasUrduAddress(pathname)) return moveTo(`/ur${pathname === "/" ? "" : pathname}`);
  }
  // A page without the /ur prefix is English at that address for everyone.
  if (!prefix && hasUrduAddress(pathname) && request.method !== "GET") locale = "en";

  /** Continues to the page in the reader's language. */
  const proceed = () => {
    const init = { request: { headers: request.headers } };
    if (noLanguage) return NextResponse.next(init);
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
    const page = NextResponse.rewrite(url, init);
    if (prefix === "ur" && saved !== "ur") {
      page.cookies.set(LOCALE_COOKIE, "ur", { path: "/", maxAge: YEAR, sameSite: "lax" });
    }
    return page;
  };

  let response = proceed();
  const lowerPath = pathname.toLowerCase();
  const inApp = isAndroidApp(request.headers.get("user-agent"));

  // Super admin pages are not part of the app. They check the visitor themselves;
  // this only keeps them out of it.
  if (inApp && matchesRoute(lowerPath, "/admin")) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // A sign-in that was started in the app came back in the phone's browser.
  if (!inApp && lowerPath === "/auth/callback" && request.nextUrl.searchParams.get("app") === "1") {
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}/auth/app-return`;
    return NextResponse.rewrite(url);
  }

  // Verification and public content should not wait on an authentication call.
  // Protected pages perform the session refresh and authorization work below.
  if (
    (noLanguage && !lowerPath.startsWith("/api")) ||
    lowerPath === "/" ||
    PUBLIC_ROUTES.some((route) => matchesRoute(lowerPath, route.toLowerCase()))
  ) {
    return response;
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value,
            ...options,
          });
          response = proceed();
          response.cookies.set({
            name,
            value,
            ...options,
          });
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value: "",
            ...options,
          });
          response = proceed();
          response.cookies.set({
            name,
            value: "",
            ...options,
          });
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isClientRoute = lowerPath === "/client" || lowerPath.startsWith("/client/");

  // Client portal pages: require a signed-in user linked to an enabled client record.
  if (isClientRoute) {
    if (!user) {
      return NextResponse.redirect(new URL("/client-login", request.url));
    }

    // Security-definer lookup: portal clients cannot read the clients table directly.
    const { data: linkedClientId } = await supabase.rpc("portal_linked_client_id");
    if (typeof linkedClientId !== "string") {
      // Signed in, but not a portal client (e.g. a lawyer): send them to their app.
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    return response;
  }

  // Portal clients reaching lawyer pages are redirected by the app layout,
  // which already loads the profile (no extra lookup needed here).

  const isProtectedRoute = PROTECTED_ROUTES.some((route) =>
    matchesRoute(lowerPath, route),
  );

  // Only known application sections require sign-in. Unknown URLs must reach
  // Next.js so visitors get a real 404 instead of a misleading login screen.
  if (!user && isProtectedRoute) {
    const signInUrl = new URL("/sign-in", request.url);
    signInUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(signInUrl);
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
