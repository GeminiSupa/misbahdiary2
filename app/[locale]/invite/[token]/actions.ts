"use server";

import { acceptInviteSchema } from "@/lib/validation/invite";
import { publicError } from "@/lib/server/public-error";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { supabaseAdminClient } from "@/lib/supabase/admin";
import { getClientFromUser } from "@/lib/server/client-portal";
import { findAuthUserByEmail, normalizeEmail } from "@/lib/server/client-portal-auth";

type ActionResult = {
  success?: boolean;
  message?: string;
  requiresLogin?: boolean;
  redirectTo?: string;
  fieldErrors?: Record<string, string[]>;
};

export async function acceptInvitation(formData: FormData): Promise<ActionResult> {
  const submission = {
    token: formData.get("token"),
    fullName: formData.get("fullName"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
    phone: formData.get("phone"),
    languagePreference: formData.get("languagePreference"),
  };

  const parsed = acceptInviteSchema.safeParse(submission);

  if (!parsed.success) {
    return {
      message: "Please review the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { token, fullName, password, phone, languagePreference } = parsed.data;

  const { data: invitation, error: invitationError } = await supabaseAdminClient
    .from("firm_invitations")
    .select("id, firm_id, email, role, status, expires_at")
    .eq("token", token)
    .maybeSingle();

  if (invitationError || !invitation) {
    return { message: "Invitation not found or already handled." };
  }

  if (invitation.status !== "pending") {
    return { message: `This invitation is already ${invitation.status}.` };
  }

  // Clients get their own portal; joining the firm would show them everyone's cases.
  if (invitation.role === "client") {
    return { message: "This invitation cannot be used. Ask your lawyer to open the client portal for you instead." };
  }

  if (invitation.expires_at && new Date(invitation.expires_at) < new Date()) {
    await supabaseAdminClient
      .from("firm_invitations")
      .update({ status: "expired" })
      .eq("id", invitation.id);
    return { message: "This invitation has expired. Please request a new one." };
  }

  const existingUser = await findAuthUserByEmail(normalizeEmail(invitation.email));

  if (existingUser) {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user: signedInUser },
    } = await supabase.auth.getUser();

    if (!signedInUser || signedInUser.id !== existingUser.id) {
      return {
        success: true,
        requiresLogin: true,
        message: "Sign in to your existing account before accepting this invitation.",
        redirectTo: `/sign-in?email=${encodeURIComponent(invitation.email)}&redirect=${encodeURIComponent(`/invite/${token}`)}`,
      };
    }

    // One account is either a client or a member of a firm, never both.
    if (await getClientFromUser(existingUser.id)) {
      return { message: "This account is a client portal account, so it cannot join a firm. Ask for an invitation to another email address." };
    }

    const { data: existingProfile } = await supabaseAdminClient
      .from("profiles")
      .select("firm_id, full_name")
      .eq("id", existingUser.id)
      .maybeSingle();

    // If user is in a different firm, block the action
    if (existingProfile?.firm_id && existingProfile.firm_id !== invitation.firm_id) {
      return {
        message: "You are already a member of another firm. Leave it first from Settings → Account → Leave firm, then open this invitation again.",
      };
    }

    // User exists but not in a firm, or is in the same firm (updating role)
    const { error: profileError } = await supabaseAdminClient
      .from("profiles")
      .update({
        firm_id: invitation.firm_id,
        role: invitation.role,
        full_name: fullName,
        phone: phone || null,
        language_preference: languagePreference,
      })
      .eq("id", existingUser.id);

    if (profileError) {
      return { message: publicError("Unable to join the firm", profileError) };
    }

    const { error: acceptError } = await supabaseAdminClient
      .from("firm_invitations")
      .update({ status: "accepted", accepted_at: new Date().toISOString() })
      .eq("id", invitation.id);

    if (acceptError) {
      return { message: publicError("Unable to complete the invitation", acceptError) };
    }

    return {
      success: true,
      redirectTo: "/dashboard",
    };
  }

  const createUserResponse = await supabaseAdminClient.auth.admin.createUser({
    email: invitation.email,
    password,
    email_confirm: true,
    user_metadata: {
      full_name: fullName,
    },
  });

  if (createUserResponse.error || !createUserResponse.data.user) {
    return {
      message: publicError("Unable to create your account", createUserResponse.error),
    };
  }

  const newUser = createUserResponse.data.user;

  const { error: profileError } = await supabaseAdminClient
    .from("profiles")
    .update({
      firm_id: invitation.firm_id,
      role: invitation.role,
      full_name: fullName,
      phone: phone || null,
      language_preference: languagePreference,
    })
    .eq("id", newUser.id);

  if (profileError) {
    await supabaseAdminClient.auth.admin.deleteUser(newUser.id);
    return { message: publicError("Unable to set up your profile", profileError) };
  }

  const { error: acceptError } = await supabaseAdminClient
    .from("firm_invitations")
    .update({ status: "accepted", accepted_at: new Date().toISOString() })
    .eq("id", invitation.id);

  if (acceptError) {
    await supabaseAdminClient.auth.admin.deleteUser(newUser.id);
    return { message: publicError("Unable to complete the invitation", acceptError) };
  }

  const supabase = await createSupabaseServerClient();
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: invitation.email,
    password,
  });

  if (signInError) {
    return {
      success: true,
      requiresLogin: true,
      message: "Account created. Please sign in with your new password.",
      redirectTo: `/sign-in?email=${encodeURIComponent(invitation.email)}`,
    };
  }

  return {
    success: true,
    redirectTo: "/dashboard",
  };
}
