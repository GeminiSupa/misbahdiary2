import { after, NextRequest, NextResponse } from "next/server";
import { publicError } from "@/lib/server/public-error";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { supabaseAdminClient } from "@/lib/supabase/admin";
import { canSetClientPortalCredentials } from "@/lib/server/access-control";
import {
  getOrCreateAuthUserWithOptionalPassword,
  normalizeEmail,
  PortalAccountConflictError,
  portalPasswordSchema,
  sendClientPortalMagicLink,
  validatePortalEmail,
} from "@/lib/server/client-portal-auth";
import { whyFeatureOff } from "@/lib/server/firm-access";

type EnablePortalBody = {
  password?: unknown;
  sendMagicLink?: unknown;
};

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id: clientId } = await context.params;
    if (!clientId) {
      return NextResponse.json({ message: "Client ID is required." }, { status: 400 });
    }

    const rawBody = (await request.json().catch(() => ({}))) as EnablePortalBody;
    const passwordRaw = typeof rawBody.password === "string" ? rawBody.password : "";
    const passwordTrimmed = passwordRaw.trim();
    const wantsPassword = passwordTrimmed.length > 0;

    if (wantsPassword) {
      const parsed = portalPasswordSchema.safeParse(passwordTrimmed);
      if (!parsed.success) {
        const msg = parsed.error.flatten().formErrors[0] ?? "Invalid password.";
        return NextResponse.json({ message: msg }, { status: 400 });
      }
    }

    /** Opt-in: Resend proxy email. Without this, a portal password is required. */
    const sendMagicLink = rawBody.sendMagicLink === true;

    if (!sendMagicLink && !wantsPassword) {
      return NextResponse.json(
        {
          message:
            "Set a portal password for the client, or pass sendMagicLink: true to send a login email instead.",
        },
        { status: 400 },
      );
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

    // Also for a login link: it goes to the email on the client's record, which any member can edit.
    if (!(await canSetClientPortalCredentials(user.id, profile.firm_id, clientId))) {
      return NextResponse.json(
        { message: "Only a lawyer who can see all cases of this client can open their portal." },
        { status: 403 },
      );
    }

    const { data: client, error: clientError } = await supabase
      .from("clients")
      .select("id, firm_id, email, auth_user_id, portal_enabled")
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

    const normalizedEmail = normalizeEmail(client.email ?? "");
    if (!validatePortalEmail(normalizedEmail)) {
      return NextResponse.json(
        { message: "Client must have a valid email before enabling portal access." },
        { status: 400 },
      );
    }

    const { data: duplicateClients, error: duplicateError } = await supabase
      .from("clients")
      .select("id, auth_user_id, portal_enabled")
      .neq("id", client.id)
      .ilike("email", normalizedEmail)
      .limit(5);

    if (duplicateError) {
      return NextResponse.json(
        { message: publicError("Failed to validate duplicate emails", duplicateError) },
        { status: 500 },
      );
    }

    const conflictingClient = (duplicateClients ?? []).find(
      (item) => Boolean(item.auth_user_id) || item.portal_enabled,
    );
    if (conflictingClient) {
      return NextResponse.json(
        {
          message:
            "This email is already linked to another client portal account. Resolve duplicate client emails first.",
        },
        { status: 409 },
      );
    }

    const portalAuthUser = await getOrCreateAuthUserWithOptionalPassword(
      normalizedEmail,
      wantsPassword ? passwordTrimmed : null,
      profile.firm_id,
    );

    // Portal linkage columns are protected in the database; only trusted server
    // code (service role) may set them, scoped to the requester's firm.
    const { error: updateError } = await supabaseAdminClient
      .from("clients")
      .update({
        auth_user_id: portalAuthUser.id,
        portal_enabled: true,
        updated_at: new Date().toISOString(),
      })
      .eq("id", client.id)
      .eq("firm_id", profile.firm_id);

    if (updateError) {
      return NextResponse.json(
        { message: publicError("Failed to enable client portal", updateError) },
        { status: 500 },
      );
    }

    console.info("[client-portal] enabled", {
      clientId: client.id,
      authUserId: portalAuthUser.id,
      enabledBy: user.id,
      passwordSet: wantsPassword,
      sendMagicLink,
    });

    let responseMessage = "Client portal enabled.";
    if (sendMagicLink) {
      responseMessage = "Client portal enabled. Login link email is being sent.";
    } else if (wantsPassword) {
      responseMessage =
        "Client portal enabled with password. Share credentials securely with the client (no login email was sent).";
    }

    const response = NextResponse.json({
      success: true,
      clientId: client.id,
      authUserId: portalAuthUser.id,
      portalEnabled: true,
      message: responseMessage,
    });

    if (sendMagicLink) {
      // after() keeps the serverless function alive until the email is out.
      after(async () => {
        try {
          const linkResult = await sendClientPortalMagicLink({
            normalizedEmail,
            requestOrigin: request.nextUrl.origin,
            scopeKey: client.id,
          });
          if (!linkResult.ok) {
            console.error("[client-portal] email send failed:", linkResult.message);
          }
        } catch (err) {
          console.error("[client-portal] email send failed", err);
        }
      });
    }

    return response;
  } catch (error) {
    if (error instanceof PortalAccountConflictError) {
      return NextResponse.json({ message: error.message }, { status: error.status });
    }
    if (error instanceof Error && error.message.startsWith("Unable to")) {
      return NextResponse.json({ message: publicError("Unable to enable the client portal", error) }, { status: 500 });
    }
    return NextResponse.json(
      { message: publicError("Something went wrong", error) },
      { status: 500 },
    );
  }
}
