"use server";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createFirmSchema, type CreateFirmSchema } from "@/lib/validation/admin";
import { isSuperAdmin } from "@/lib/server/access-control";
import { logAdminAction } from "@/lib/server/super-admin";

type ActionState = {
  success?: boolean;
  message?: string;
  fieldErrors?: Record<string, string[]>;
};

/**
 * Verify that the current user is a super admin
 */
async function verifySuperAdmin(): Promise<{ userId: string } | ActionState> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/sign-in");
  }

  const isAdmin = await isSuperAdmin(user.id);
  if (!isAdmin) {
    return {
      message: "Access denied. Super admin privileges required.",
    };
  }

  return { userId: user.id };
}

/**
 * Create a new firm with a firm owner
 */
export async function createFirmWithOwner(
  values: CreateFirmSchema,
): Promise<ActionState> {
  const adminCheck = await verifySuperAdmin();
  if ("message" in adminCheck) {
    return adminCheck;
  }

  const parsed = createFirmSchema.safeParse(values);
  if (!parsed.success) {
    return {
      message: "Please review the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { supabaseAdminClient } = await import("@/lib/supabase/admin");
  const { findAuthUserByEmail, normalizeEmail } = await import("@/lib/server/client-portal-auth");

  // Check if firm owner email already exists (scans all pages, not just the first 50 users)
  const existingUser = await findAuthUserByEmail(normalizeEmail(parsed.data.ownerEmail));

  if (existingUser) {
    return { message: "A user with this email already exists." };
  }

  try {
    // Create firm owner user account
    const { data: newUser, error: createError } = await supabaseAdminClient.auth.admin.createUser({
      email: parsed.data.ownerEmail,
      password: parsed.data.ownerPassword,
      email_confirm: true,
      user_metadata: {
        role: "principal_partner",
        full_name: parsed.data.ownerFullName,
      },
    });

    if (createError || !newUser.user) {
      return {
        message: createError?.message || "Failed to create firm owner account",
      };
    }

    // Create the firm with free access (service role: the owner is another user).
    const { data: firm, error: firmError } = await supabaseAdminClient
      .from("firms")
      .insert({
        name: parsed.data.firmName,
        contact_email: parsed.data.contactEmail,
        contact_phone: parsed.data.contactPhone || null,
        address: parsed.data.address || null,
        owner_id: newUser.user.id,
        locale: "en-PK",
        timezone: "Asia/Karachi",
      })
      .select("id")
      .single();

    if (firmError || !firm) {
      // Rollback: delete the user if firm creation fails
      await supabaseAdminClient.auth.admin.deleteUser(newUser.user.id);
      return {
        message: firmError?.message || "Failed to create firm",
      };
    }

    // Update profile with firm_id and role
    const { error: profileError } = await supabaseAdminClient
      .from("profiles")
      .update({
        firm_id: firm.id,
        role: "principal_partner",
        full_name: parsed.data.ownerFullName,
      })
      .eq("id", newUser.user.id);

    if (profileError) {
      // Try inserting if update fails
      const { error: insertError } = await supabaseAdminClient.from("profiles").insert({
        id: newUser.user.id,
        firm_id: firm.id,
        role: "principal_partner",
        full_name: parsed.data.ownerFullName,
      });

      if (insertError) {
        console.error("Failed to create/update profile after firm creation:", insertError);
        return {
          message: "Firm and user were created but profile setup failed. Please contact support.",
        };
      }
    }

    await logAdminAction({ action: "admin_firm_created", entityType: "firm", entityId: firm.id, details: { name: parsed.data.firmName } });
    return { success: true };
  } catch (error) {
    console.error("Error creating firm with owner:", error);
    return {
      message: error instanceof Error ? error.message : "Failed to create firm",
    };
  }
}
