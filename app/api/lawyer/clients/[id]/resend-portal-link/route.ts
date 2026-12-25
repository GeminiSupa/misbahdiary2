import { NextRequest, NextResponse } from "next/server";
import { publicError } from "@/lib/server/public-error";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  getPortalAccountEmail,
  sendClientPortalMagicLink,
  validatePortalEmail,
} from "@/lib/server/client-portal-auth";
import { whyFeatureOff } from "@/lib/server/firm-access";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id: clientId } = await context.params;
    if (!clientId) {
      return NextResponse.json({ message: "Client ID is required." }, { status: 400 });
    }

    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("firm_id")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError || !profile?.firm_id) {
      return NextResponse.json(
        { message: "You must belong to a firm to manage client portal access." },
        { status: 403 },
      );
    }

    const off = await whyFeatureOff(profile.firm_id, "portal");
    if (off) return NextResponse.json({ message: off }, { status: 403 });

    const { data: client, error: clientError } = await supabase
      .from("clients")
      .select("id, firm_id, email, portal_enabled, auth_user_id")
      .eq("id", clientId)
      .eq("firm_id", profile.firm_id)
      .maybeSingle();

    if (clientError) {
      return NextResponse.json(
        { message: publicError("Failed to load client", clientError) },
        { status: 500 },
      );
    }

    if (!client) {
      return NextResponse.json({ message: "Client not found." }, { status: 404 });
    }

    if (!client.portal_enabled || !client.auth_user_id) {
      return NextResponse.json(
        { message: "Portal must be enabled before sending a login link." },
        { status: 400 },
      );
    }

    // Send to the email of the linked login account, not whatever is currently
    // typed on the client record (which firm members can edit).
    const normalizedEmail = (await getPortalAccountEmail(client.auth_user_id)) ?? "";
    if (!validatePortalEmail(normalizedEmail)) {
      return NextResponse.json(
        { message: "Client must have a valid email to receive login links." },
        { status: 400 },
      );
    }

    const linkResult = await sendClientPortalMagicLink({
      normalizedEmail,
      requestOrigin: request.nextUrl.origin,
      scopeKey: client.id,
    });

    if (!linkResult.ok) {
      if (typeof linkResult.retryAfterSeconds === "number") {
        return NextResponse.json(
          {
            message: linkResult.message,
            retryAfterSeconds: linkResult.retryAfterSeconds,
          },
          { status: 429 },
        );
      }
      return NextResponse.json(
        { message: publicError("Could not send login link", linkResult.message) },
        { status: 502 },
      );
    }

    console.info("[client-portal] login-link-resent", {
      clientId: client.id,
      authUserId: client.auth_user_id,
      sentBy: user.id,
    });

    return NextResponse.json({
      success: true,
      message: "Login link sent successfully.",
    });
  } catch (error) {
    return NextResponse.json(
      { message: publicError("Something went wrong", error) },
      { status: 500 },
    );
  }
}
