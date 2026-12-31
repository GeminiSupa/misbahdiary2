import { z } from "zod";
import { placeFields } from "@/lib/validation/place";

/** New firm signup is for the account owner only — always Principal / Partner. */
export const ONBOARDING_ACCOUNT_ROLE = "principal_partner" as const;

export const onboardingSchema = z.object({
  firmName: z.string().trim().min(2, "Firm name must be at least 2 characters").max(120, "Firm name is too long"),
  contactEmail: z.string().trim().email("Provide a valid email address").max(320),
  contactPhone: z
    .string()
    .min(6, "Provide a valid contact number")
    .max(20, "Contact number looks too long")
    .optional()
    .or(z.literal("")),
  ...placeFields,
  fullName: z.string().trim().min(2, "Your name must be at least 2 characters").max(120, "Name is too long"),
});

export type OnboardingSchema = z.infer<typeof onboardingSchema>;

