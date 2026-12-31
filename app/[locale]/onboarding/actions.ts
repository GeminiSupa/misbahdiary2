"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { supabaseAdminClient } from "@/lib/supabase/admin";
import { getLinkedPortalClientId } from "@/lib/supabase/portal-link";
import { onboardingSchema } from "@/lib/validation/onboarding";
import { placeColumns } from "@/lib/validation/place";
import type { OnboardingSchema } from "@/lib/validation/onboarding";

export type OnboardingPayload = OnboardingSchema;

type ActionState = {
  success?: boolean;
  message?: string;
  fieldErrors?: Record<string, string[]>;
};

export async function completeOnboarding(
  values: OnboardingSchema,
): Promise<ActionState> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/sign-in");
  }

  const parsed = onboardingSchema.safeParse(values);

  if (!parsed.success) {
    return {
      message: "Please review the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { firmName, contactEmail, contactPhone, fullName, country, zone } = parsed.data;

  // Client-portal accounts must never become firm owners, also not after the
  // firm switched the portal off: the link is gone then, but the tag stays.
  if (user.app_metadata.portal_firm_id || (await getLinkedPortalClientId(supabase))) {
    return { message: "Client portal accounts cannot create a firm." };
  }

  const { data: existingProfile } = await supabase
    .from("profiles")
    .select("firm_id")
    .eq("id", user.id)
    .maybeSingle();
  if (existingProfile?.firm_id) {
    return { message: "Your account already belongs to a firm." };
  }

  // Firm creation and role assignment are privileged writes, so they run with
  // the service role after the checks above (users cannot set firm_id/role).
  const { data: firm, error: firmError } = await supabaseAdminClient
    .from("firms")
    .insert({
      name: firmName,
      contact_email: contactEmail,
      contact_phone: contactPhone ? contactPhone : null,
      locale: "en-PK",
      timezone: "Asia/Karachi",
      owner_id: user.id,
      // Pakistan is the default of the database.
      ...(country === "PK" ? {} : { ...placeColumns(country, zone), locale: `en-${country}` }),
    })
    .select("id")
    .single();

  if (firmError || !firm) {
    console.error("Onboarding firm creation failed:", firmError?.message);
    return { message: "Could not create your firm. Please try again." };
  }

  // Firm owner is always a principal partner.
  const userRole = "principal_partner";

  // Older accounts may predate the profile trigger; make sure a row exists.
  await supabaseAdminClient
    .from("profiles")
    .upsert({ id: user.id }, { onConflict: "id", ignoreDuplicates: true });

  const { data: claimedProfile, error: profileError } = await supabaseAdminClient
    .from("profiles")
    .update({
      firm_id: firm.id,
      full_name: fullName,
      role: userRole,
      phone: contactPhone ? contactPhone : null,
    })
    .eq("id", user.id)
    .is("firm_id", null)
    .select("id")
    .maybeSingle();

  if (profileError || !claimedProfile) {
    const { error: rollbackError } = await supabaseAdminClient
      .from("firms")
      .delete()
      .eq("id", firm.id)
      .eq("owner_id", user.id);
    console.error("Onboarding profile update failed:", profileError?.message);
    return {
      message: rollbackError
        ? "Profile setup failed and the incomplete firm could not be removed. Please contact support."
        : "Could not finish setting up your profile. Please try again.",
    };
  }

  // Send welcome email (non-blocking; do not fail onboarding if email fails)
  const { sendWelcomeEmail } = await import("@/lib/email/welcome");
  // Always send to the verified account email, never to a typed-in address.
  sendWelcomeEmail(user.email ?? contactEmail, fullName).then((result) => {
    if (!result.success && process.env.NODE_ENV === "development") {
      console.warn("Welcome email not sent:", result.error);
    }
  });

  revalidatePath("/dashboard");
  revalidatePath("/");
  revalidatePath("/onboarding");

  return { success: true };
}
