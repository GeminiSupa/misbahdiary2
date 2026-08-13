import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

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

  const pathname = request.nextUrl.pathname;
  const isClientRoute = pathname.startsWith("/client/");
  const isLawyerRoute = pathname.startsWith("/lawyer/");

  // Search / DNS verification files in `public/` must be readable without a session.
  // Otherwise middleware redirects unauthenticated requests to /sign-in and Bing/Google cannot verify.
  const lowerPath = pathname.toLowerCase();
  if (
    lowerPath === "/bingsiteauth.xml" ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    pathname === "/ads.txt"
  ) {
    return response;
  }

  // Public routes that don't require authentication
  const publicRoutes = [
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
    "/confirm",
    "/client-login",
    "/auth/callback",
    "/diagnostics",
    "/privacy",
    "/terms",
    "/api/webhooks",
  ];

  const isPublicRoute =
    lowerPath === "/" ||
    publicRoutes.some((route) => lowerPath.startsWith(route.toLowerCase()));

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

  // If not authenticated and trying to access protected non-API route, redirect to sign-in
  if (!user && !isPublicRoute && !pathname.startsWith("/api")) {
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
