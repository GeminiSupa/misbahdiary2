import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_ROUTES = [
  "/blog",
  "/guides",
  "/zakat-calculator",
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
  "/messages",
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

  const isClientRoute = pathname.startsWith("/client/");
  const isLawyerRoute = pathname.startsWith("/lawyer/");

  // Resolve client mapping once for client/lawyer specific routes.
  let clientForUser: { id: string } | null = null;
  if (user && (isClientRoute || isLawyerRoute)) {
    const { data: client } = await supabase
      .from("clients")
      .select("id")
      .eq("auth_user_id", user.id)
      .eq("portal_enabled", true)
      .maybeSingle();
    clientForUser = client ?? null;
  }

  // Client routes: require authenticated, mapped client portal user.
  if (isClientRoute) {
    if (!user) {
      const signInUrl = new URL("/sign-in", request.url);
      signInUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(signInUrl);
    }

    if (!clientForUser) {
      const signInUrl = new URL("/sign-in", request.url);
      signInUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(signInUrl);
    }

    // Valid portal session.
    return response;
  }

  // Lawyer routes: block client users and send them to client dashboard.
  if (isLawyerRoute && user && clientForUser) {
    const clientDashboardUrl = new URL("/client/dashboard", request.url);
    return NextResponse.redirect(clientDashboardUrl);
  }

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
