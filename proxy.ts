import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_ROUTES = [
  "/blog",
  "/guides",
  "/zakat-calculator",
  "/lawyers",
  "/for-lawyers",
  "/overseas",
  "/conversation",
  "/lawyers-in-islamabad",
  "/lawyers-in-lahore",
  "/lawyers-in-karachi",
  "/lawyers-in-",
  "/islamabad",
  "/lahore",
  "/karachi",
  "/secp-company-registration-pakistan",
  "/services/secp-registration",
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
  "/api/exchange-rates",
  "/privacy",
  "/terms",
] as const;

const PROTECTED_ROUTES = [
  "/activity",
  "/admin",
  "/ai-assistant",
  "/billing",
  "/calendar",
  "/cases",
  "/clients",
  "/dashboard",
  "/enquiries",
  "/messages",
  "/my-listing",
  "/onboarding",
  "/search",
  "/settings",
  "/user-manual",
] as const;

function matchesRoute(pathname: string, route: string) {
  return pathname === route || pathname.startsWith(`${route}/`);
}

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const pathname = request.nextUrl.pathname;
  const lowerPath = pathname.toLowerCase();

  // Verification and public content should not wait on an authentication call.
  // Protected pages perform the session refresh and authorization work below.
  if (
    lowerPath === "/bingsiteauth.xml" ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    pathname === "/ads.txt" ||
    pathname === "/llms.txt" ||
    pathname === "/manifest.webmanifest" ||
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
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          });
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
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          });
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
