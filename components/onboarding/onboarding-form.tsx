"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { OnboardingPayload } from "@/app/onboarding/actions";
import { completeOnboarding } from "@/app/onboarding/actions";
import { Loader2 } from "lucide-react";
import { onboardingSchema } from "@/lib/validation/onboarding";

type OnboardingFormProps = {
  defaultValues: Partial<OnboardingPayload>;
};

export function OnboardingForm({ defaultValues }: OnboardingFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [practiceType, setPracticeType] = useState<"firm" | "solo">("firm");
  const isSolo = practiceType === "solo";

  // Solo advocates don't need to invent a firm name: derive it from their name.
  const submitForm = (event: React.FormEvent<HTMLFormElement>) => {
    if (isSolo) {
      const name = form.getValues("fullName").trim();
      form.setValue("firmName", name ? `${name} (Advocate)` : "", { shouldValidate: false });
    }
    return form.handleSubmit(handleSubmit)(event);
  };

  const form = useForm<OnboardingPayload>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      firmName: defaultValues.firmName ?? "",
      contactEmail: defaultValues.contactEmail ?? "",
      contactPhone: defaultValues.contactPhone ?? "",
      fullName: defaultValues.fullName ?? "",
    },
  });

  const handleSubmit = async (values: OnboardingPayload) => {
    setFormError(null);
    setIsSubmitting(true);

    const result = await completeOnboarding(values);

    if (result.success) {
      router.replace("/dashboard");
      router.refresh();
      return;
    }

    if (result.fieldErrors) {
      Object.entries(result.fieldErrors).forEach(([key, messages]) => {
        const message = messages?.[0];
        if (message) {
          form.setError(key as keyof OnboardingPayload, {
            type: "server",
            message,
          });
        }
      });
    }

    if (result.message) {
      setFormError(result.message);
    }

    setIsSubmitting(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Set up your practice</h1>
        <p className="mt-1.5 text-muted-foreground">You can change all of this later in Settings.</p>
      </div>

      {formError && (
        <Alert variant="destructive">
          <AlertTitle>Unable to finish setup</AlertTitle>
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      )}

      <Form {...form}>
        <form onSubmit={submitForm} className="space-y-6">
          {/* Firm Information */}
          <div className="space-y-4">

            <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="How do you practise?">
              {(
                [
                  { value: "firm", label: "Law firm / chambers" },
                  { value: "solo", label: "Solo advocate" },
                ] as const
              ).map((option) => (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={practiceType === option.value}
                  onClick={() => setPracticeType(option.value)}
                  className={`min-h-12 rounded-lg border px-3 text-sm font-medium transition-colors ${
                    practiceType === option.value
                      ? "border-primary bg-primary/10 text-foreground"
                      : "border-border text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            {isSolo ? (
              <p className="text-xs text-muted-foreground">
                We&apos;ll use your name as your practice name. You can change it later in Settings.
              </p>
            ) : null}

            <FormField
              control={form.control}
              name="firmName"
              render={({ field }) => (
                <FormItem className={isSolo ? "hidden" : undefined}>
                  <FormLabel>
                    Firm name
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Khan & Associates"
                      autoComplete="organization"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="contactEmail"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Contact email
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="email"
                        placeholder="contact@lawfirm.pk"
                        autoComplete="email"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="contactPhone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Contact number
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="tel"
                        placeholder="+92 300 1234567"
                        autoComplete="tel"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>


          {/* Personal Information */}
          <div className="space-y-4">

            <FormField
              control={form.control}
              name="fullName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Your full name
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Adv. Ayesha Khan"
                      autoComplete="name"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <p className="text-sm text-muted-foreground">
              You will be the firm&apos;s owner. Invite your team from Settings when you are ready.
            </p>
          </div>


          <div className="flex justify-end gap-3 pt-2">
            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                  <span>Setting up...</span>
                </>
              ) : (
                <>
                  <span>Open my diary</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
