"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { onboardingSchema } from "@/lib/validation/onboarding";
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

  const { firmName, contactEmail, contactPhone, fullName } = parsed.data;

  const { data: existingProfile } = await supabase
    .from("profiles")
    .select("firm_id")
    .eq("id", user.id)
    .maybeSingle();
  if (existingProfile?.firm_id) {
    return { message: "Your account already belongs to a firm." };
  }

  const { data: firm, error: firmError } = await supabase
    .from("firms")
    .insert({
      name: firmName,
      contact_email: contactEmail,
      contact_phone: contactPhone ? contactPhone : null,
      locale: "en-PK",
      timezone: "Asia/Karachi",
      owner_id: user.id,
    })
    .select("id")
    .single();

  if (firmError) {
    return { message: `Could not create firm: ${firmError.message}` };
  }

  // Firm Owner should automatically be assigned principal_partner role
  // (They are the firm owner, so they must have principal_partner permissions)
  const userRole = "principal_partner";

  const { error: profileError } = await supabase
    .from("profiles")
    .upsert(
      {
        id: user.id,
        firm_id: firm.id,
        full_name: fullName,
        role: userRole,
        phone: contactPhone ? contactPhone : null,
      },
      { onConflict: "id" },
    );

  if (profileError) {
    const { error: rollbackError } = await supabase
      .from("firms")
      .delete()
      .eq("id", firm.id)
      .eq("owner_id", user.id);
    return {
      message: rollbackError
        ? "Profile setup failed and the incomplete firm could not be removed. Please contact support."
        : `Profile update failed: ${profileError.message}`,
    };
  }

  // Send welcome email (non-blocking; do not fail onboarding if email fails)
  const { sendWelcomeEmail } = await import("@/lib/email/welcome");
  sendWelcomeEmail(contactEmail, fullName).then((result) => {
    if (!result.success && process.env.NODE_ENV === "development") {
      console.warn("Welcome email not sent:", result.error);
    }
  });

  revalidatePath("/dashboard");
  revalidatePath("/");
  revalidatePath("/onboarding");

  return { success: true };
}
