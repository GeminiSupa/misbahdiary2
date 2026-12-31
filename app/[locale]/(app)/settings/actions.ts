"use server";
import { randomBytes } from "node:crypto";
import { deleteCard } from "@/lib/server/lawyer-listings";
import { publicError } from "@/lib/server/public-error";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { logPasswordChanged, logUserUpdated, logUserDeleted } from "@/lib/audit/logger";
import { getMember, type Result } from "@/lib/server/office";
import { placeColumns, placeFields } from "@/lib/validation/place";
import { billingSettingsSchema, notificationPreferencesSchema } from "@/lib/validation/settings";
import { formatDateTime } from "@/lib/time";
import { getFirmAccess } from "@/lib/server/firm-access";

const profileSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  phone: z.string().optional().or(z.literal("")),
  languagePreference: z.enum(["en", "ur"]).default("en"),
});

const firmSchema = z.object({
  name: z.string().min(2, "Firm name is required"),
  contactEmail: z.string().email("Enter a valid email"),
  contactPhone: z.string().optional().or(z.literal("")),
  address: z.string().optional().or(z.literal("")),
});

const invitationSchema = z.object({
  email: z.string().email("Enter a valid email"),
  role: z.enum([
    "principal_partner",
    "associate",
    "paralegal",
    "of_counsel",
    "staff",
  ]),
});


const staffSchema = z.object({
  userId: z.string().uuid("Select a teammate"),
  role: z.enum(["junior", "senior", "staff"]),
  assignedCourts: z.array(z.string()).optional(),
  assignedDistricts: z.array(z.string()).optional(),
});

type ActionState = {
  success?: boolean;
  message?: string;
  fieldErrors?: Record<string, string[]>;
};

export async function updateProfileSettings(values: z.infer<typeof profileSchema>): Promise<ActionState> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/sign-in");
  }

  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) {
    return {
      message: "Please review the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile) {
    return { message: "Profile not found." };
  }

  const { error: updateError } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.fullName,
      phone: parsed.data.phone || null,
      language_preference: parsed.data.languagePreference,
    })
    .eq("id", user.id);

  if (updateError) {
    return { message: publicError("Could not update profile", updateError) };
  }

  revalidatePath("/settings");
  revalidatePath("/dashboard");

  return { success: true };
}

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[a-z]/, "Password must contain at least one lowercase letter")
      .regex(/[0-9]/, "Password must contain at least one number"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export async function changePassword(
  values: z.infer<typeof changePasswordSchema>,
): Promise<ActionState> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/sign-in");
  }

  const parsed = changePasswordSchema.safeParse(values);
  if (!parsed.success) {
    return {
      message: "Please review the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  // Rate limiting: Check recent password change attempts
  // In production, use Redis or database for rate limiting
  // For now, we'll use a simple approach with session storage on client side

  // Verify current password by attempting to sign in
  // Note: This will create a new session, but we'll restore the original session
  const { data: verifySession, error: verifyError } = await supabase.auth.signInWithPassword({
    email: user.email!,
    password: parsed.data.currentPassword,
  });

  if (verifyError || !verifySession.user) {
    return {
      message: "Current password is incorrect.",
      fieldErrors: {
        currentPassword: ["Current password is incorrect"],
      },
    };
  }

  // Restore original session by getting user again
  const { data: { user: currentUser } } = await supabase.auth.getUser();
  if (!currentUser) {
    return {
      message: "Session error. Please try again.",
    };
  }

  // Update password
  const { error: updateError } = await supabase.auth.updateUser({
    password: parsed.data.newPassword,
  });

  if (updateError) {
    return {
      message: publicError("Failed to update password", updateError),
    };
  }

  // Send email notification
  const { sendPasswordChangeNotification } = await import("@/lib/email/service");
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .maybeSingle();

  const userName = profile?.full_name || user.email || "User";
  const timestamp = formatDateTime(new Date());
  
  await sendPasswordChangeNotification(user.email!, userName, timestamp).catch((error) => {
    console.error("Failed to send password change notification email:", error);
    // Don't fail the operation if email fails
  });

  // Log audit event
  await logPasswordChanged(user.id).catch((error) => {
    console.error("Failed to log audit event:", error);
    // Don't fail the operation if audit logging fails
  });

  revalidatePath("/settings");

  return { success: true };
}

export async function updateFirmSettings(values: z.infer<typeof firmSchema>): Promise<ActionState> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/sign-in");
  }

  const parsed = firmSchema.safeParse(values);
  if (!parsed.success) {
    return {
      message: "Please review the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("firm_id")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.firm_id) {
    return { message: "Join or create a firm before updating its details." };
  }

  const { data: firm } = await supabase
    .from("firms")
    .select("owner_id")
    .eq("id", profile.firm_id)
    .maybeSingle();

  if (!firm) {
    return { message: "Firm not found." };
  }

  if (firm.owner_id !== user.id) {
    return { message: "Only the firm owner can update firm details." };
  }

  const { error: updateError } = await supabase
    .from("firms")
    .update({
      name: parsed.data.name,
      contact_email: parsed.data.contactEmail,
      contact_phone: parsed.data.contactPhone || null,
      address: parsed.data.address || null,
    })
    .eq("id", profile.firm_id);

  if (updateError) {
    return { message: publicError("Could not update firm", updateError) };
  }

  revalidatePath("/settings");
  revalidatePath("/dashboard");

  return { success: true };
}

/** Country, currency and time zone. The currency stays once there are invoices in it. */
export async function updateFirmPlace(values: Record<string, string>): Promise<Result> {
  const { db, firmId, userId } = await getMember();
  const parsed = z.object(placeFields).safeParse(values);
  if (!parsed.success) return { success: false, message: parsed.error.issues[0].message };
  const { data: firm } = await db.from("firms").select("*").eq("id", firmId).maybeSingle();
  if (firm?.owner_id !== userId) return { success: false, message: "Only the firm owner can update firm details." };
  const place = placeColumns(parsed.data.country, parsed.data.zone);
  if (place.currency !== (firm.currency ?? "PKR")) {
    const { count } = await db.from("invoices").select("id", { count: "exact", head: true }).eq("firm_id", firmId);
    if (count) return { success: false, message: "Your invoices are in another currency, so the country can no longer be changed here. Please contact us." };
  }
  const { error } = await db.from("firms").update(place).eq("id", firmId);
  if (error) return { success: false, message: publicError("Could not update firm", error) };
  revalidatePath("/", "layout");
  return { success: true };
}

export async function updateNotificationPreferences(
  values: z.infer<typeof notificationPreferencesSchema>,
): Promise<ActionState> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/sign-in");
  }

  const parsed = notificationPreferencesSchema.safeParse(values);

  if (!parsed.success) {
    return {
      message: "Please review the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const choices = {
    profile_id: user.id,
    hearing_reminders: parsed.data.hearingReminders,
    invoice_reminders: parsed.data.invoiceReminders,
    announcement_updates: parsed.data.announcementUpdates,
  };
  const { error: upsertError } = await supabase.from("notification_preferences").upsert({
    ...choices,
    deadline_reminders: parsed.data.deadlineReminders,
    message_alerts: parsed.data.messageAlerts,
    reminder_hours: parsed.data.reminderHours,
    // The last three are newer than the generated types.
  } as never);

  // The database update has not been run yet: keep the choices it does know.
  if (upsertError?.code === "PGRST204") {
    const { error: olderError } = await supabase.from("notification_preferences").upsert(choices);
    if (!olderError) return { message: "The choices for deadlines, messages and times cannot be saved yet. The others were saved." };
  }
  if (upsertError) {
    return { message: publicError("Could not update notifications", upsertError) };
  }

  revalidatePath("/settings");

  return { success: true };
}

export async function createInvitation(values: z.infer<typeof invitationSchema>): Promise<ActionState> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/sign-in");
  }

  const parsed = invitationSchema.safeParse(values);
  if (!parsed.success) {
    return {
      message: "Please review the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("firm_id, role")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.firm_id) {
    return { message: "Join or create a firm before inviting teammates." };
  }

  // Check if user can send invitations (Firm Owners and Principal Partners)
  const { data: firm } = await supabase
    .from("firms")
    .select("owner_id")
    .eq("id", profile.firm_id)
    .maybeSingle();

  const isOwner = firm?.owner_id === user.id;
  const canInvite = isOwner || profile.role === "principal_partner";

  if (!canInvite) {
    return {
      message: "Only Firm Owners and Principal Partners can send invitations to add team members.",
    };
  }

  // The database checks the limit again when the invitation is accepted.
  const { maxUsers } = await getFirmAccess(profile.firm_id);
  if (maxUsers > 0) {
    const [members, invited] = await Promise.all([
      supabase.from("profiles").select("id", { count: "exact", head: true }).eq("firm_id", profile.firm_id),
      supabase
        .from("firm_invitations")
        .select("id", { count: "exact", head: true })
        .eq("firm_id", profile.firm_id)
        .eq("status", "pending")
        .gt("expires_at", new Date().toISOString()),
    ]);
    if ((members.count ?? 0) + (invited.count ?? 0) >= maxUsers) {
      return { message: `This firm has reached its limit of users (${maxUsers}). Contact us to add more.` };
    }
  }

  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString();
  const token = randomBytes(24).toString("hex");

  const { error: insertError } = await supabase.from("firm_invitations").insert({
    firm_id: profile.firm_id,
    email: parsed.data.email,
    role: parsed.data.role,
    token,
    invited_by: user.id,
    expires_at: expiresAt,
  });

  if (insertError) {
    return { message: publicError("Could not create invitation", insertError) };
  }

  // Send invitation email
  const { sendInvitationEmail } = await import("@/lib/email/service");
  const { data: inviterProfile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .maybeSingle();

  const inviterName = inviterProfile?.full_name || undefined;
  
  const emailResult = await sendInvitationEmail(
    parsed.data.email,
    parsed.data.role,
    token,
    inviterName,
  );

  if (!emailResult.success) {
    await supabase
      .from("firm_invitations")
      .delete()
      .eq("firm_id", profile.firm_id)
      .eq("token", token);
    return {
      message:
        emailResult.error === "Email service not configured"
          ? "Email delivery is not configured. Ask an administrator to configure Resend before sending invitations."
          : "The invitation email could not be sent. Please try again.",
    };
  }

  revalidatePath("/settings");

  return { success: true };
}

export async function revokeInvitation(invitationId: string): Promise<ActionState> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/sign-in");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("firm_id")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.firm_id) {
    return { message: "Join or create a firm before managing invitations." };
  }

  const { error: updateError } = await supabase
    .from("firm_invitations")
    .update({ status: "revoked" })
    .eq("id", invitationId)
    .eq("firm_id", profile.firm_id);

  if (updateError) {
    return { message: publicError("Could not revoke invitation", updateError) };
  }

  revalidatePath("/settings");

  return { success: true };
}

export async function upsertStaffMember(
  values: z.infer<typeof staffSchema>,
): Promise<ActionState> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/sign-in");
  }

  const parsed = staffSchema.safeParse(values);
  if (!parsed.success) {
    return {
      message: "Please review the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { data: actorProfile } = await supabase
    .from("profiles")
    .select("firm_id, role")
    .eq("id", user.id)
    .maybeSingle();

  if (!actorProfile?.firm_id) {
    return { message: "Join or create a firm before managing staff." };
  }

  const { data: firm } = await supabase
    .from("firms")
    .select("owner_id")
    .eq("id", actorProfile.firm_id)
    .maybeSingle();

  const isOwner = firm?.owner_id === user.id;
  const canManageStaff = isOwner || actorProfile.role === "principal_partner";

  if (!canManageStaff) {
    return { message: "Only firm owners or principal partners can manage staff." };
  }

  const { data: targetProfile } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", parsed.data.userId)
    .eq("firm_id", actorProfile.firm_id)
    .maybeSingle();

  if (!targetProfile) {
    return { message: "Selected teammate is not part of this firm." };
  }

  const normalise = (input?: string[]) =>
    (input ?? []).map((item) => item.trim()).filter(Boolean);

  const { error: upsertError } = await supabase.from("staff").upsert({
    user_id: parsed.data.userId,
    firm_id: actorProfile.firm_id,
    role: parsed.data.role,
    assigned_courts: normalise(parsed.data.assignedCourts),
    assigned_districts: normalise(parsed.data.assignedDistricts),
  });

  if (upsertError) {
    return { message: publicError("Unable to save staff member", upsertError) };
  }

  revalidatePath("/settings");
  revalidatePath("/cases");

  return { success: true };
}

export async function removeStaffMember(staffUserId: string): Promise<ActionState> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/sign-in");
  }

  const { data: actorProfile } = await supabase
    .from("profiles")
    .select("firm_id, role")
    .eq("id", user.id)
    .maybeSingle();

  if (!actorProfile?.firm_id) {
    return { message: "Join or create a firm before managing staff." };
  }

  const { data: firm } = await supabase
    .from("firms")
    .select("owner_id")
    .eq("id", actorProfile.firm_id)
    .maybeSingle();

  const isOwner = firm?.owner_id === user.id;
  const canManageStaff = isOwner || actorProfile.role === "principal_partner";

  if (!canManageStaff) {
    return { message: "Only firm owners or principal partners can manage staff." };
  }

  const { error: deleteError } = await supabase
    .from("staff")
    .delete()
    .eq("user_id", staffUserId)
    .eq("firm_id", actorProfile.firm_id);

  if (deleteError) {
    return { message: publicError("Unable to remove staff member", deleteError) };
  }

  revalidatePath("/settings");
  revalidatePath("/cases");

  return { success: true };
}

export async function updateBillingSettings(
  values: z.infer<typeof billingSettingsSchema>,
): Promise<ActionState> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/sign-in");
  }

  const parsed = billingSettingsSchema.safeParse(values);
  if (!parsed.success) {
    return {
      message: "Please review the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("firm_id, role")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.firm_id) {
    return { message: "Join or create a firm before updating billing settings." };
  }

  // Check if user can edit billing settings (Firm Owners and Principal Partners)
  const { data: firm } = await supabase
    .from("firms")
    .select("owner_id")
    .eq("id", profile.firm_id)
    .maybeSingle();

  const isOwner = firm?.owner_id === user.id;
  const canEdit = isOwner || profile.role === "principal_partner";

  if (!canEdit) {
    return { message: "Only Firm Owners and Principal Partners can update billing settings." };
  }

  // Upsert billing settings
  // Note: billing_settings table not in TypeScript types yet, using type assertion
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error: upsertError } = await (supabase as any)
    .from("billing_settings")
    .upsert(
      {
        firm_id: profile.firm_id,
        invoice_prefix: parsed.data.invoicePrefix,
        invoice_number_format: parsed.data.invoiceNumberFormat,
        next_invoice_number: parsed.data.nextInvoiceNumber,
        default_payment_terms_days: parsed.data.defaultPaymentTermsDays,
        default_currency: parsed.data.defaultCurrency,
        sales_tax_rate: parsed.data.salesTaxRate,
        sales_tax_label: parsed.data.salesTaxLabel,
        tax_registration_number: parsed.data.taxRegistrationNumber || null,
        sales_tax_registration_number: parsed.data.salesTaxRegistrationNumber || null,
        payment_methods: parsed.data.paymentMethods,
        bank_name: parsed.data.bankName || null,
        account_title: parsed.data.accountTitle || null,
        account_number: parsed.data.accountNumber || null,
        iban: parsed.data.iban || null,
        swift_code: parsed.data.swiftCode || null,
        branch_code: parsed.data.branchCode || null,
        branch_address: parsed.data.branchAddress || null,
        invoice_footer: parsed.data.invoiceFooter || null,
        invoice_notes: parsed.data.invoiceNotes || null,
        auto_generate_invoice_number: parsed.data.autoGenerateInvoiceNumber,
      },
      {
        onConflict: "firm_id",
      },
    );

  if (upsertError) {
    return { message: publicError("Could not update billing settings", upsertError) };
  }

  revalidatePath("/settings");
  revalidatePath("/billing");

  return { success: true };
}

/** A firm must not demote or delete an account that runs the platform. */
async function belongsToSuperAdmin(userId: string): Promise<boolean> {
  const { supabaseAdminClient } = await import("@/lib/supabase/admin");
  const { data, error } = await supabaseAdminClient.from("profiles").select("is_super_admin" as "id").eq("id", userId).maybeSingle();
  return Boolean(error) || (data as { is_super_admin?: boolean } | null)?.is_super_admin === true;
}

// Update team member schema
const updateTeamMemberSchema = z.object({
  teamMemberId: z.string().uuid("Invalid user ID"),
  fullName: z.string().min(2, "Full name is required"),
  role: z.enum([
    "principal_partner",
    "associate",
    "paralegal",
    "of_counsel",
    "staff",
  ]),
});

export async function updateTeamMember(
  values: z.infer<typeof updateTeamMemberSchema>,
): Promise<ActionState> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/sign-in");
  }

  const parsed = updateTeamMemberSchema.safeParse(values);
  if (!parsed.success) {
    return {
      message: "Please review the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  // Check if actor can manage team members
  const { data: actorProfile } = await supabase
    .from("profiles")
    .select("firm_id, role")
    .eq("id", user.id)
    .maybeSingle();

  if (!actorProfile?.firm_id) {
    return { message: "Join or create a firm before managing team members." };
  }

  const { data: firm } = await supabase
    .from("firms")
    .select("owner_id")
    .eq("id", actorProfile.firm_id)
    .maybeSingle();

  const isOwner = firm?.owner_id === user.id;
  const canManageTeam = isOwner || actorProfile.role === "principal_partner";

  if (!canManageTeam) {
    return {
      message: "Only Firm Owners and Principal Partners can manage team members.",
    };
  }

  // Check if target user is in the same firm
  const { data: targetProfile } = await supabase
    .from("profiles")
    .select("firm_id, role")
    .eq("id", parsed.data.teamMemberId)
    .maybeSingle();

  if (!targetProfile) {
    return { message: "Team member not found." };
  }

  if (targetProfile.firm_id !== actorProfile.firm_id) {
    return { message: "You can only manage team members in your own firm." };
  }

  if (await belongsToSuperAdmin(parsed.data.teamMemberId)) {
    return { message: "This account can only be changed by the platform team." };
  }

  // Prevent changing firm owner's role
  if (firm?.owner_id === parsed.data.teamMemberId && parsed.data.role !== "principal_partner") {
    return {
      message: "Cannot change the firm owner's role. The owner must remain a Principal Partner.",
    };
  }

  // Role changes are privileged writes: the actor was verified as owner or
  // principal partner above, and the update is scoped to their firm.
  const { supabaseAdminClient } = await import("@/lib/supabase/admin");
  const { data: updatedMember, error: updateError } = await supabaseAdminClient
    .from("profiles")
    .update({
      full_name: parsed.data.fullName,
      role: parsed.data.role,
    })
    .eq("id", parsed.data.teamMemberId)
    .eq("firm_id", actorProfile.firm_id)
    .select("id")
    .maybeSingle();

  if (updateError || !updatedMember) {
    return { message: "Could not update team member. Please try again." };
  }

  // Update auth.users metadata for role consistency
  const { error: authUpdateError } = await supabaseAdminClient.auth.admin.updateUserById(
    parsed.data.teamMemberId,
    {
      user_metadata: {
        full_name: parsed.data.fullName,
        role: parsed.data.role,
      },
    },
  );

  if (authUpdateError) {
    console.error("Failed to update auth user metadata for team member:", authUpdateError);
    // Don't fail the entire operation, but log the error
  }

  // Log audit event
  await logUserUpdated(parsed.data.teamMemberId, parsed.data.fullName, parsed.data.role).catch(
    (error) => {
      console.error("Failed to log audit event:", error);
    },
  );

  revalidatePath("/settings");
  revalidatePath("/dashboard");

  return {
    success: true,
    message: `Team member "${parsed.data.fullName}" has been updated successfully.`,
  };
}

export async function deleteTeamMember(teamMemberId: string): Promise<ActionState> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/sign-in");
  }

  // Check if actor can manage team members
  const { data: actorProfile } = await supabase
    .from("profiles")
    .select("firm_id, role")
    .eq("id", user.id)
    .maybeSingle();

  if (!actorProfile?.firm_id) {
    return { message: "Join or create a firm before managing team members." };
  }

  const { data: firm } = await supabase
    .from("firms")
    .select("owner_id")
    .eq("id", actorProfile.firm_id)
    .maybeSingle();

  const isOwner = firm?.owner_id === user.id;
  const canManageTeam = isOwner || actorProfile.role === "principal_partner";

  if (!canManageTeam) {
    return {
      message: "Only Firm Owners and Principal Partners can delete team members.",
    };
  }

  // Prevent deleting yourself
  if (teamMemberId === user.id) {
    return { message: "You cannot delete your own account from here." };
  }

  // Prevent deleting firm owner
  if (teamMemberId === firm?.owner_id) {
    return {
      message: "The firm owner's account cannot be deleted.",
    };
  }

  // Get the team member's profile to ensure they belong to the current firm
  const { data: teamMemberProfile, error: fetchProfileError } = await supabase
    .from("profiles")
    .select("firm_id, full_name")
    .eq("id", teamMemberId)
    .maybeSingle();

  if (fetchProfileError || !teamMemberProfile) {
    return { message: "Team member not found." };
  }

  const teamMemberData = teamMemberProfile as { firm_id: string | null; full_name: string | null };
  
  if (teamMemberData.firm_id !== actorProfile.firm_id) {
    return { message: "You can only delete team members from your own firm." };
  }

  if (await belongsToSuperAdmin(teamMemberId)) {
    return { message: "This account can only be changed by the platform team." };
  }

  const { supabaseAdminClient } = await import("@/lib/supabase/admin");

  try {
    // Get email from auth.users for audit log
    const { data: authUser } = await supabaseAdminClient.auth.admin.getUserById(teamMemberId);
    const teamMemberEmail = authUser?.user?.email ?? "unknown";

    // Their public listing goes with the account, but a bar card file would not.
    const { data: listing } = await supabaseAdminClient
      .from("lawyer_listings")
      .select("card_path")
      .eq("user_id", teamMemberId)
      .maybeSingle();

    // Delete user from Supabase Auth (this will cascade delete the profile)
    const { error: deleteError } = await supabaseAdminClient.auth.admin.deleteUser(teamMemberId);

    if (deleteError) {
      return { message: publicError("Failed to delete team member", deleteError) };
    }

    await deleteCard(listing?.card_path);

    await logUserDeleted(teamMemberId, teamMemberEmail).catch((error) => {
      console.error("Failed to log audit event for user deletion:", error);
    });

    revalidatePath("/settings");
    revalidatePath("/dashboard");
    revalidatePath("/cases");

    return { success: true, message: `Team member "${teamMemberData.full_name ?? teamMemberEmail}" deleted successfully.` };
  } catch (error) {
    console.error("Error deleting team member:", error);
    return {
      message: error instanceof Error ? error.message : "Failed to delete team member",
    };
  }
}

/**
 * Leave the current firm. Firm owners cannot leave (ownership must be
 * transferred first). The profile is detached from the firm and reset to a
 * plain account, so the user can join another firm or create their own.
 */
export async function leaveFirm(): Promise<{ success?: boolean; message?: string }> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/sign-in");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("firm_id, full_name")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.firm_id) {
    return { message: "You are not a member of a firm." };
  }

  const { data: firm } = await supabase
    .from("firms")
    .select("owner_id")
    .eq("id", profile.firm_id)
    .maybeSingle();

  if (firm?.owner_id === user.id) {
    return {
      message:
        "You own this firm, so you can't leave it. Contact support to transfer ownership to another partner first.",
    };
  }

  // Privileged write (firm_id/role are protected): service role, scoped to this user.
  const { supabaseAdminClient } = await import("@/lib/supabase/admin");
  const { error: updateError } = await supabaseAdminClient
    .from("profiles")
    .update({ firm_id: null, role: "client" })
    .eq("id", user.id)
    .eq("firm_id", profile.firm_id);

  if (updateError) {
    console.error("leaveFirm failed:", updateError.message);
    return { message: "Could not leave the firm. Please try again." };
  }

  await logUserUpdated(user.id, profile.full_name ?? "", "left_firm").catch((logError) =>
    console.error("Failed to log leave-firm event:", logError),
  );

  revalidatePath("/", "layout");
  return { success: true };
}
